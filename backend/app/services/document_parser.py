from pathlib import Path
from pypdf import PdfReader


def parse_txt(file_path: str) -> str:
    path = Path(file_path)

    try:
        return path.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        return path.read_text(encoding="gbk")


def parse_pdf(file_path: str) -> str:
    path = Path(file_path)
    reader = PdfReader(str(path))

    text_parts = []

    for page in reader.pages:
        page_text = page.extract_text()

        if page_text:
            text_parts.append(page_text)

    return "\n".join(text_parts)


def parse_document(file_path: str, content_type: str) -> str:
    if content_type == "text/plain":
        return parse_txt(file_path)

    if content_type == "application/pdf":
        return parse_pdf(file_path)

    raise ValueError("Unsupported file type")