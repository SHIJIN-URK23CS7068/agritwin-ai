"""Open-Meteo client -- free, no API key/signup required, which matters for
a student project with no budget for a paid weather API key. Docs:
https://open-meteo.com/en/docs
"""

import logging

import httpx
from sqlalchemy.orm import Session

from app.config import settings
from app.database import SessionLocal
from app.models.farm import Farm
from app.models.weather import WeatherSnapshot

logger = logging.getLogger("cloud.weather")


def fetch_current_weather(latitude: float, longitude: float) -> dict:
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "current": "temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m,uv_index",
        "timezone": "auto",
    }
    response = httpx.get(settings.open_meteo_base_url, params=params, timeout=10)
    response.raise_for_status()
    return response.json()


def refresh_weather_for_farm(db: Session, farm: Farm) -> WeatherSnapshot:
    raw = fetch_current_weather(farm.latitude, farm.longitude)
    current = raw.get("current", {})

    snapshot = WeatherSnapshot(
        farm_id=farm.id,
        temperature_c=current.get("temperature_2m", 0.0),
        humidity_pct=current.get("relative_humidity_2m", 0.0),
        rain_probability_pct=current.get("precipitation_probability", 0.0),
        wind_speed_kmh=current.get("wind_speed_10m", 0.0),
        uv_index=current.get("uv_index", 0.0),
        raw=raw,
    )
    db.add(snapshot)
    db.commit()
    db.refresh(snapshot)
    return snapshot


def refresh_weather_for_all_farms(db: Session) -> int:
    farms = db.query(Farm).all()
    count = 0
    for farm in farms:
        try:
            refresh_weather_for_farm(db, farm)
            count += 1
        except httpx.HTTPError as exc:
            logger.warning("Weather fetch failed for farm %s: %s", farm.id, exc)
    return count


def scheduled_refresh_all_weather() -> None:
    """APScheduler entry point -- opens its own session like
    digital_twin_engine.recompute_all_twins does."""
    db = SessionLocal()
    try:
        count = refresh_weather_for_all_farms(db)
        if count:
            logger.info("Refreshed weather for %d farm(s)", count)
    finally:
        db.close()
