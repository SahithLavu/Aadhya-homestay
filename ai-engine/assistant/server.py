"""Reuse the existing V3 ranker, keeping the model in memory between requests."""
from contextlib import asynccontextmanager
from threading import Lock
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import aadhya_v3 as engine

lock = Lock()

@asynccontextmanager
async def lifespan(app):
    app.state.search = engine.build_search()
    yield

app = FastAPI(title="Ask Aadhya V4", lifespan=lifespan)
app.add_middleware(CORSMiddleware,
    allow_origins=[f"http://{host}:{port}" for host in ("localhost","127.0.0.1")
                   for port in (5173,5174)],
    allow_methods=["POST","GET"], allow_headers=["Content-Type"])

class Question(BaseModel):
    question: str = Field(min_length=1, max_length=300, pattern=r"\S")

@app.get("/health")
def health():
    return {"ready": True, "topics": list(engine.FAQ)}

@app.post("/chat")
def chat(data: Question):
    question = data.question.strip()
    with lock:
        ranked = app.state.search(question)
    topic, reason = engine.decide(question, ranked)
    # Use only an approved answer. A similarity score isn't a probability.
    return {"topic": topic, "answer": engine.FAQ[topic][2] if topic else engine.FALLBACK,
            "reason": reason, "score": round(ranked[0][1], 3)}
