from fastapi import FastAPI
from app.routers import documents, chat

app = FastAPI(
    title="AI Document QA API",
    description="A backend API for uploading documents and asking questions based on their content.",
    version="0.1.0",
)


@app.get("/")
def read_root():
    return {"message": "AI Document QA backend is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(documents.router)
app.include_router(chat.router)