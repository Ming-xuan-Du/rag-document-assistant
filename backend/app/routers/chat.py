from fastapi import APIRouter
from pydantic import BaseModel

from app.services.rag import generate_answer


router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)


class ChatRequest(BaseModel):
    question: str
    document_id: str | None = None


@router.post("")
def chat(request: ChatRequest):
    result = generate_answer(
        question=request.question,
        document_id=request.document_id
    )

    return {
        "question": request.question,
        "document_id": request.document_id,
        "answer": result["answer"],
        "sources": result["sources"]
    }