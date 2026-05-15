from fastapi import APIRouter, UploadFile, File, HTTPException
from pathlib import Path
import shutil
import uuid

from app.services.document_parser import parse_document

router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_CONTENT_TYPES = {
    "application/pdf": ".pdf",
    "text/plain": ".txt",
}

documents = []


@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and TXT files are allowed."
        )

    file_extension = ALLOWED_CONTENT_TYPES[file.content_type]
    file_id = str(uuid.uuid4())
    saved_filename = f"{file_id}{file_extension}"
    saved_path = UPLOAD_DIR / saved_filename

    with saved_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = saved_path.stat().st_size

    try:
        extracted_text = parse_document(
            file_path=str(saved_path),
            content_type=file.content_type
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to parse document: {str(error)}"
        )

    document = {
        "id": file_id,
        "original_filename": file.filename,
        "saved_filename": saved_filename,
        "content_type": file.content_type,
        "size": file_size,
        "saved_path": str(saved_path),
        "extracted_text_length": len(extracted_text),
        "extracted_text_preview": extracted_text[:300].replace("\n", " ")
    }

    documents.append(document)

    return {
        "message": "Document uploaded and parsed successfully",
        "document": document
    }


@router.get("")
def get_documents():
    return {
        "documents": documents
    }


@router.get("/{document_id}")
def get_document(document_id: str):
    for document in documents:
        if document["id"] == document_id:
            return {"document": document}

    raise HTTPException(
        status_code=404,
        detail="Document not found"
    )


@router.delete("/{document_id}")
def delete_document(document_id: str):
    for document in documents:
        if document["id"] == document_id:
            saved_path = Path(document["saved_path"])

            if saved_path.exists():
                saved_path.unlink()

            documents.remove(document)

            return {
                "message": "Document deleted successfully"
            }

    raise HTTPException(
        status_code=404,
        detail="Document not found"
    )