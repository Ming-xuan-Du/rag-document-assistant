from pathlib import Path
from typing import Any

from openai import OpenAI
from dotenv import load_dotenv

from app.services.vector_store import search_similar_chunks

BASE_DIR = Path(__file__).resolve().parents[2]
ENV_PATH = BASE_DIR / ".env"

load_dotenv(dotenv_path=ENV_PATH)

client = OpenAI()


def build_context(matched_chunks: list[dict[str, Any]]) -> str:
    context_parts = []

    for chunk in matched_chunks:
        context_parts.append(
            f"[Source: document_id={chunk['document_id']}, chunk_id={chunk['chunk_id']}]\n"
            f"{chunk['content']}"
        )

    return "\n\n".join(context_parts)


def generate_answer(question: str, document_id: str | None = None) -> dict[str, Any]:
    matched_chunks = search_similar_chunks(
        query=question,
        n_results=3,
        document_id=document_id
    )

    if not matched_chunks:
        return {
            "answer": "I could not find relevant information in the uploaded documents.",
            "sources": []
        }

    context = build_context(matched_chunks)

    prompt = f"""
You are a helpful AI assistant for a document question-answering system.

Use ONLY the document context below to answer the user's question.
If the answer is not in the context, say:
"I could not find that information in the uploaded document."

Document context:
{context}

User question:
{question}

Answer clearly and concisely.
"""

    try:
        response = client.responses.create(
        model="gpt-4.1-mini",
        input=prompt
        )

        answer = response.output_text

    except Exception as error:
        answer = (
            "AI answer generation is currently unavailable, "
            "but I found the most relevant document content below:\n\n"
            + matched_chunks[0]["content"]
        )

    sources = []

    for chunk in matched_chunks:
        sources.append({
            "document_id": chunk["document_id"],
            "chunk_id": chunk["chunk_id"],
            "content_preview": chunk["content"][:200],
            "distance": chunk["distance"]
        })

    return {
        "answer": answer,
        "sources": sources
    }