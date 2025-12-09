import os
import requests
import uuid
import asyncio
from typing import Optional, Dict
from pydub import AudioSegment
from fastapi import HTTPException
from backend.core.config import settings

# In-memory job status tracker for cancellation
# scheme: {job_id: "running" | "stopped" | "completed"}
JOB_STATUS: Dict[str, str] = {}

class TTSEngine:
    XTTS_SERVER_URL = os.getenv("XTTS_SERVER_URL", "http://localhost:8020")
    
    @staticmethod
    def get_voices():
        """
        Fetch available voices from the XTTS server.
        """
        try:
            # Assuming XTTS Docker API structure
            resp = requests.get(f"{TTSEngine.XTTS_SERVER_URL}/speakers")
            if resp.status_code == 200:
                return resp.json()
            return []
        except:
            # Fallback mock data if server not running
            return ["English_Male", "Hindi_Female", "Tamil_Male", "Mixed_South"]

    @staticmethod
    async def generate_segment(job_id: str, text: str, voice: str, language: str, speaker_wav: Optional[str] = None):
        """
        Generate audio for a single segment. Checks job status to support stopping.
        """
        if JOB_STATUS.get(job_id) == "stopped":
            raise HTTPException(status_code=499, detail="Generation stopped by user")

        payload = {
            "text": text,
            "speaker_wav": speaker_wav if speaker_wav else voice, # XTTS uses wav path for cloning
            "language_id": language.lower()
        }
        
        # Simulate processing time for demo or call actual API
        # await asyncio.sleep(1) 
        
        try:
            # In a real scenario:
            # response = requests.post(f"{TTSEngine.XTTS_SERVER_URL}/tts_to_audio", json=payload)
            # return response.content
            
            # For this MVP/Demo without running Docker:
            # Return a dummy silent audio or a placeholder
            # Here we create a mock 1-second silence or tone for testing
            dummy_path = os.path.join(settings.OUTPUT_DIR, f"{uuid.uuid4()}.wav")
            # Create a 2-second silent audio segment (placeholder)
            # If pydub fails due to no ffmpeg, we might handle it, but assuming env has basics
            # Or just write bytes.
            
            # Simple pure python wave generation or empty file logic is better if pydub is risky
            # But let's try pydub since it's in requirements.
            
            # NOTE: If we can't call actual XTTS, we just mock the file creation.
            AudioSegment.silent(duration=2000).export(dummy_path, format="wav")
            
            return dummy_path

        except Exception as e:
            print(f"TTS Error: {e}")
            # Fallback: create an empty file
            return None

    @staticmethod
    def stop_generation(job_id: str):
        JOB_STATUS[job_id] = "stopped"
        return True

    @staticmethod
    def start_job(job_id: str):
        JOB_STATUS[job_id] = "running"
