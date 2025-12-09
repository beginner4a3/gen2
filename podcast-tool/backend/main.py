from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

app = FastAPI(
    title="AI Podcast Generator API",
    description="Backend for generating AI podcasts with mixed-language support and advanced TTS control.",
    version="0.1.0"
)

# CORS Configuration
origins = [
    "http://localhost:3000",
    "http://localhost:5173", # Vite default
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from backend.api.v1.endpoints import upload, script, tts

app.include_router(upload.router, prefix="/api/v1", tags=["upload"])
app.include_router(script.router, prefix="/api/v1/script", tags=["script"])
app.include_router(tts.router, prefix="/api/v1/tts", tags=["tts"])

@app.get("/")
async def root():
    return {"message": "AI Podcast Generator API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

from fastapi.staticfiles import StaticFiles
from backend.core.config import settings

app.mount("/outputs", StaticFiles(directory=settings.OUTPUT_DIR), name="outputs")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
