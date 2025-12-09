from fastapi import APIRouter, HTTPException, Body
from backend.services.script_generator import ScriptGenerator, ScriptRequest, ScriptResponse

router = APIRouter()

@router.post("/generate", response_model=ScriptResponse)
async def generate_script(request: ScriptRequest = Body(...)):
    """
    Generate a podcast script using OpenAI or Gemini.
    """
    try:
        return await ScriptGenerator.generate_script(request)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
