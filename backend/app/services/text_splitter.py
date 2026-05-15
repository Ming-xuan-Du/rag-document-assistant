def split_text_into_chunks(
    text: str,
    document_id: str,
    chunk_size: int = 800,
    chunk_overlap: int = 100
) -> list[dict]:
    if not text:
        return []

    chunks = []
    start = 0
    chunk_id = 1

    while start < len(text):
        end = start + chunk_size
        chunk_content = text[start:end].strip()

        if chunk_content:
            chunks.append({
                "document_id": document_id,
                "chunk_id": chunk_id,
                "content": chunk_content
            })

        chunk_id += 1
        start += chunk_size - chunk_overlap

    return chunks