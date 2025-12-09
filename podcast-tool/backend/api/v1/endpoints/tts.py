import uuid
from typing import List, Optional
from fastapi import APIRouter, Body, HTTPException, BackgroundTasks
from pydantic import BaseModel
from backend.services.tts_engine import TTSEngine

router = APIRouter()

class VoiceResponse(BaseModel):
    voices: List[str]

class GenerateRequest(BaseModel):
    script_lines: List[dict] # {speaker, text, emotion}
    speaker1_voice: str
    speaker2_voice: str
    speaker1_ref_audio: Optional[str] = None # path to uploaded wav for cloning
    speaker2_ref_audio: Optional[str] = None

class GenerationResponse(BaseModel):
    job_id: str
    message: str

@router.get("/voices", response_model=VoiceResponse)
def list_voices():
    voices = TTSEngine.get_voices()
    return VoiceResponse(voices=voices)

from backend.services.podcast_orchestrator import PodcastOrchestrator

@router.post("/generate-podcast", response_model=GenerationResponse)
async def generate_podcast(request: GenerateRequest, background_tasks: BackgroundTasks):
    job_id = str(uuid.uuid4())
    TTSEngine.start_job(job_id)
    
    background_tasks.add_task(
        PodcastOrchestrator.process_podcast_job,
        job_id,
        request.script_lines,
        request.speaker1_voice,
        request.speaker2_voice,
        request.speaker1_ref_audio,
        request.speaker2_ref_audio
    )
    
    return GenerationResponse(job_id=job_id, message="Podcast generation started")

@router.post("/stop/{job_id}")
def stop_generation(job_id: str):
    TTSEngine.stop_generation(job_id)
    return {"message": "Generation stopped"}

@router.get("/status/{job_id}")
def get_job_status(job_id: str):
    status = JOB_STATUS.get(job_id, "unknown")
    # simplified return
    return {
        "job_id": job_id,
        "status": status,
        "output_url": f"http://localhost:8000/outputs/podcast_{job_id}.mp3" if status == "completed" else None
    }
