from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.farm import Farm
from app.models.sensor import SensorReading
from app.models.user import User
from app.schemas.sensor import SensorReadingIn, SensorReadingOut
from app.security import get_current_user

router = APIRouter(prefix="/api/farms/{farm_id}/sensors", tags=["sensors"])


def _assert_owns_farm(farm_id: int, current_user: User, db: Session) -> None:
    farm = db.get(Farm, farm_id)
    if not farm or farm.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Farm not found")


@router.get("/latest", response_model=SensorReadingOut)
def latest_reading(farm_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _assert_owns_farm(farm_id, current_user, db)
    reading = (
        db.query(SensorReading)
        .filter(SensorReading.farm_id == farm_id)
        .order_by(desc(SensorReading.recorded_at))
        .first()
    )
    if not reading:
        raise HTTPException(status_code=404, detail="No sensor readings yet for this farm")
    return reading


@router.get("/history", response_model=list[SensorReadingOut])
def sensor_history(
    farm_id: int,
    limit: int = 200,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _assert_owns_farm(farm_id, current_user, db)
    return (
        db.query(SensorReading)
        .filter(SensorReading.farm_id == farm_id)
        .order_by(desc(SensorReading.recorded_at))
        .limit(min(limit, 1000))
        .all()
    )


@router.post("", response_model=SensorReadingOut, status_code=201)
def ingest_reading(
    farm_id: int,
    payload: SensorReadingIn,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """HTTP fallback ingestion path, used when MQTT isn't available (e.g. a
    demo machine without the broker running) -- same effect as a message
    arriving via the MQTT subscriber."""
    _assert_owns_farm(farm_id, current_user, db)
    if payload.farm_id != farm_id:
        raise HTTPException(status_code=400, detail="farm_id mismatch between path and body")

    reading = SensorReading(**payload.model_dump(exclude_none=True))
    db.add(reading)
    db.commit()
    db.refresh(reading)
    return reading
