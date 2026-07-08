from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc
from sqlalchemy.orm import Session

import httpx

from app.database import get_db
from app.models.farm import Farm
from app.models.user import User
from app.models.weather import WeatherSnapshot
from app.schemas.weather import WeatherSnapshotOut
from app.security import get_current_user
from app.services.weather_service import refresh_weather_for_farm

router = APIRouter(prefix="/api/farms/{farm_id}/weather", tags=["weather"])


def _assert_owns_farm(farm_id: int, current_user: User, db: Session) -> Farm:
    farm = db.get(Farm, farm_id)
    if not farm or farm.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm


@router.get("/latest", response_model=WeatherSnapshotOut)
def latest_weather(farm_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _assert_owns_farm(farm_id, current_user, db)
    snapshot = (
        db.query(WeatherSnapshot)
        .filter(WeatherSnapshot.farm_id == farm_id)
        .order_by(desc(WeatherSnapshot.recorded_at))
        .first()
    )
    if not snapshot:
        raise HTTPException(status_code=404, detail="No weather data yet -- call /refresh first")
    return snapshot


@router.post("/refresh", response_model=WeatherSnapshotOut)
def refresh(farm_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    farm = _assert_owns_farm(farm_id, current_user, db)
    try:
        return refresh_weather_for_farm(db, farm)
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail=f"Weather provider unavailable: {exc}")
