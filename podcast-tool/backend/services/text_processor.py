import os
from fastapi import UploadFile, HTTPException
import pypdf
import docx
import aiofiles

class TextProcessor:
    @staticmethod
    async def extract_text(file: UploadFile) -> str:
        file_ext = os.path.splitext(file.filename)[1].lower()
        content = ""

        try:
            if file_ext == ".pdf":
                reader = pypdf.PdfReader(file.file)
                for page in reader.pages:
                    content += page.extract_text() + "\n"
            
            elif file_ext == ".docx":
                doc = docx.Document(file.file)
                for para in doc.paragraphs:
                    content += para.text + "\n"
            
            elif file_ext == ".txt":
                content = (await file.read()).decode("utf-8")
            
            else:
                raise HTTPException(status_code=400, detail="Unsupported file format")

        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")
        
        finally:
            await file.seek(0)
        
        return content.strip()

    @staticmethod
    async def save_upload(file: UploadFile, upload_dir: str) -> str:
        file_path = os.path.join(upload_dir, file.filename)
        async with aiofiles.open(file_path, "wb") as f:
            content = await file.read()
            await f.write(content)
        await file.seek(0)
        return file_path
