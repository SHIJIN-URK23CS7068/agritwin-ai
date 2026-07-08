from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ChatRequest(BaseModel):
    farm_id: int | None = None
    message: str
    language: str = "en"


class ChatMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    content: str
    language: str
    created_at: datetime


class ChatResponse(BaseModel):
    reply: str
    language: str
    source: str  # "ollama" | "fallback"
