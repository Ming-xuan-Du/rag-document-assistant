from fastapi import APIRouter
from pydantic import BaseModel

from app.services.vector_store import search_similar_chunks


router = APIRouter(
    prefix="/chat",
    tags=["Chat"]
)


class ChatRequest(BaseModel):
    question: str


@router.post("")
def chat(request: ChatRequest):
    matched_chunks = search_similar_chunks(
        query=request.question,
        n_results=3
    )

    return {
        "question": request.question,
        "matched_chunk_count": len(matched_chunks),
        "matched_chunks": matched_chunks
    }