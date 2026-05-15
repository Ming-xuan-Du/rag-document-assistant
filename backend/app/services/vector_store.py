from typing import Any

import chromadb


client = chromadb.PersistentClient(path="chroma_db")

collection = client.get_or_create_collection(
    name="document_chunks"
)


def add_chunks_to_vector_store(chunks: list[dict[str, Any]]) -> int:
    if not chunks:
        return 0

    ids = []
    documents = []
    metadatas = []

    for chunk in chunks:
        chunk_unique_id = f'{chunk["document_id"]}_{chunk["chunk_id"]}'

        ids.append(chunk_unique_id)
        documents.append(chunk["content"])
        metadatas.append({
            "document_id": chunk["document_id"],
            "chunk_id": chunk["chunk_id"],
        })

    collection.add(
        ids=ids,
        documents=documents,
        metadatas=metadatas
    )

    return len(chunks)


def search_similar_chunks(
    query: str,
    n_results: int = 3,
    document_id: str | None = None
) -> list[dict[str, Any]]:
    where_filter = None

    if document_id:
        where_filter = {
            "document_id": document_id
        }

    results = collection.query(
        query_texts=[query],
        n_results=n_results,
        where=where_filter
    )

    matched_chunks = []

    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]
    distances = results.get("distances", [[]])[0]

    for index, content in enumerate(documents):
        metadata = metadatas[index]
        distance = distances[index]

        matched_chunks.append({
            "document_id": metadata["document_id"],
            "chunk_id": metadata["chunk_id"],
            "content": content,
            "distance": distance
        })

    return matched_chunks