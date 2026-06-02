from fastapi import APIRouter
from pydantic import BaseModel

from app.services.rag import generate_answer

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Document, User
from app.routers.auth import get_current_user


router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)


class ChatRequest(BaseModel):
    question: str
    document_id: str | None = None


@router.post("")
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    document = db.query(Document).filter(
        Document.id == request.document_id,
        Document.owner_id == current_user.id
    ).first()

    if not document:
        raise HTTPException(
            status_code = 404,
            detail = "Document not found"
        )
    
    result = generate_answer(
        question = request.question,
        document_id = request.document_id
    )

    return{
        "question": request.question,
        "document_id": request.document_id,
        "answer": result["answer"],
        "sources": result["sources"]
    }