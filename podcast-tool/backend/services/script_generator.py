import os
import json
from typing import Optional, List
from pydantic import BaseModel
import openai
import google.generativeai as genai

class ScriptRequest(BaseModel):
    topic: str
    source_text: Optional[str] = None
    duration: int = 5 # minutes
    language: str = "English"
    speaker1_style: str = "Host"
    speaker2_style: str = "Guest"
    api_key_openai: Optional[str] = None
    api_key_gemini: Optional[str] = None
    model_provider: str = "openai" # "openai" or "gemini"

class ScriptLine(BaseModel):
    speaker: str
    text: str
    emotion: Optional[str] = None

class ScriptResponse(BaseModel):
    title: str
    lines: List[ScriptLine]

class ScriptGenerator:
    
    SYSTEM_PROMPT = """You are an expert podcast script writer. 
    Generate a natural, engaging podcast script between two speakers (Speaker 1 and Speaker 2).
    The script should be formatted as a JSON object with a 'title' field and a 'lines' array.
    Each item in 'lines' must have 'speaker' (Speaker 1 or Speaker 2), 'text' (the dialogue), and 'emotion' (optional tag like happy, sad, neutral, excited).
    
    If source text is provided, base the content on that. If only a topic is provided, improvise.
    Keep the tone suitable for the requested styles. 
    Support mixed-language usage (code-switching) if the language request implies it (e.g., Hinglish, Manglish).
    """

    @staticmethod
    async def generate_script(request: ScriptRequest) -> ScriptResponse:
        prompt = f"""
        Topic: {request.topic}
        Source Material: {request.source_text[:5000] if request.source_text else "None"}
        Duration: {request.duration} minutes
        Language: {request.language}
        Speaker 1 Style: {request.speaker1_style}
        Speaker 2 Style: {request.speaker2_style}
        
        Generate the script now in strict JSON format.
        """

        if request.model_provider == "openai":
            return await ScriptGenerator._generate_openai(request.api_key_openai, prompt)
        elif request.model_provider == "gemini":
            return await ScriptGenerator._generate_gemini(request.api_key_gemini, prompt)
        else:
            raise ValueError("Invalid model provider")

    @staticmethod
    async def _generate_openai(api_key: str, prompt: str) -> ScriptResponse:
        if not api_key:
            raise ValueError("OpenAI API Key is required")
        
        client = openai.AsyncOpenAI(api_key=api_key)
        
        response = await client.chat.completions.create(
            model="gpt-4-turbo-preview",
            messages=[
                {"role": "system", "content": ScriptGenerator.SYSTEM_PROMPT},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        
        content = response.choices[0].message.content
        return ScriptResponse.parse_raw(content)

    @staticmethod
    async def _generate_gemini(api_key: str, prompt: str) -> ScriptResponse:
        if not api_key:
            raise ValueError("Gemini API Key is required")
        
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-pro')
        
        full_prompt = f"{ScriptGenerator.SYSTEM_PROMPT}\n\n{prompt}\n\nEnsure valid JSON output."
        response = model.generate_content(full_prompt)
        
        # Basic cleanup for Gemini if it adds markdown blocks
        clean_text = response.text.replace("```json", "").replace("```", "").strip()
        try:
            return ScriptResponse.parse_raw(clean_text)
        except:
             # Fallback if structure is slightly off - simplified for demo
            return ScriptResponse(title="Error parsing script", lines=[ScriptLine(speaker="System", text="Failed to generate valid JSON script.")])

