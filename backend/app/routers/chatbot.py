from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import asc
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.chat import ChatMessage
from app.models.digital_twin import DigitalTwinState
from app.models.farm import Farm
from app.models.user import User
from app.schemas.chat import ChatMessageOut, ChatRequest, ChatResponse
from app.security import get_current_user
from app.services.llm_service import get_chat_reply

router = APIRouter(prefix="/api/chatbot", tags=["chatbot"])


def _build_farm_context(farm_id: int | None, current_user: User, db: Session) -> str | None:
    if farm_id is None:
        return None
    farm = db.get(Farm, farm_id)
    if not farm or farm.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Farm not found")

    twin = db.query(DigitalTwinState).filter(DigitalTwinState.farm_id == farm_id).first()
    if not twin:
        return f"Farm '{farm.name}' ({farm.soil_type} soil), no live sensor data yet."
    return (
        f"Farm '{farm.name}' ({farm.soil_type} soil): soil moisture {twin.soil_moisture_pct}%, "
        f"weather {twin.weather_condition}, pest risk {twin.pest_risk}, irrigation status {twin.irrigation_status}, "
        f"crop health score {twin.crop_health_score}/100."
    )


@router.post("/message", response_model=ChatResponse)
def send_message(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farm_context = _build_farm_context(payload.farm_id, current_user, db)

    db.add(ChatMessage(user_id=current_user.id, farm_id=payload.farm_id, role="user", content=payload.message, language=payload.language))
    db.commit()

    reply, source = get_chat_reply(payload.message, payload.language, farm_context)

    db.add(ChatMessage(user_id=current_user.id, farm_id=payload.farm_id, role="assistant", content=reply, language=payload.language))
    db.commit()

    return ChatResponse(reply=reply, language=payload.language, source=source)


@router.get("/history", response_model=list[ChatMessageOut])
def chat_history(
    farm_id: int | None = None,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(ChatMessage).filter(ChatMessage.user_id == current_user.id)
    if farm_id is not None:
        query = query.filter(ChatMessage.farm_id == farm_id)
    return query.order_by(asc(ChatMessage.created_at)).limit(min(limit, 500)).all()
