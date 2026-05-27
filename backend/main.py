from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import documents, chat, auth
from app.database import engine
from app.models import Base

app = FastAPI(
    title="AI Document QA API",
    description="A backend API for uploading documents and asking questions based on their content.",
    version="0.1.0",
)

Base.metadata.create_all(bind = engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root():
    return {"message": "AI Document QA backend is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(documents.router)
app.include_router(chat.router)
app.include_router(auth.router)