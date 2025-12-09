from fastapi import APIRouter, UploadFile, File, HTTPException
from backend.services.text_processor import TextProcessor
from backend.core.config import settings

router = APIRouter()

@router.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    """
    Upload a file (PDF, DOCX, TXT) and extract its text content.
    """
    if not file:
        raise HTTPException(status_code=400, detail="No file sent")

    # Save file
    file_path = await TextProcessor.save_upload(file, settings.UPLOAD_DIR)
    
    # Extract text
    extracted_text = await TextProcessor.extract_text(file)
    
    return {
        "filename": file.filename,
        "file_path": file_path,
        "extracted_text": extracted_text,
        "message": "File uploaded and processed successfully"
    }
