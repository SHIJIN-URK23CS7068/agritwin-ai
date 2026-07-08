"""Recomputes every farm's DigitalTwinState on a fixed interval from the
latest sensor reading + weather snapshot (+ AI model outputs, wired in as
those land). This is the actual "digital twin" of the project title: a
live, continuously-updated virtual model of each physical farm.
"""

import logging
from datetime import datetime, timedelta, timezone

from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.config import settings
from app.database import SessionLocal
from app.models.crop import Crop
from app.models.digital_twin import DigitalTwinState
from app.models.farm import Farm
from app.models.sensor import SensorReading
from app.models.weather import WeatherSnapshot
from app.services.alerts_service import evaluate_alerts_for_farm

logger = logging.getLogger("cloud.digital_twin")

# Rough growth-stage timeline as a fraction of total days-to-harvest, used
# only when a farm has an active crop with planting/harvest dates set.
_GROWTH_STAGE_BOUNDARIES = [
    (0.10, "seedling"),
    (0.35, "vegetative"),
    (0.65, "flowering"),
    (0.90, "maturing"),
    (1.01, "ready_for_harvest"),
]


def _estimate_growth_stage(crop: Crop | None) -> str:
    if not crop or not crop.expected_harvest_date:
        return "unknown"
    total_days = (crop.expected_harvest_date - crop.planting_date).days
    if total_days <= 0:
        return crop.growth_stage
    elapsed_days = (datetime.now(timezone.utc).date() - crop.planting_date).days
    fraction = max(0.0, min(1.0, elapsed_days / total_days))
    for threshold, stage in _GROWTH_STAGE_BOUNDARIES:
        if fraction <= threshold:
            return stage
    return "ready_for_harvest"


def _pest_risk(humidity_pct: float, air_temperature_c: float) -> str:
    # Simple agronomic heuristic: warm + humid conditions favor most common
    # crop pests/fungal pressure. Disclosed as a heuristic, not a trained model.
    if humidity_pct > 80 and air_temperature_c > 24:
        return "high"
    if humidity_pct > 65 and air_temperature_c > 20:
        return "medium"
    return "low"


def _irrigation_status(soil_moisture_pct: float, rain_probability_pct: float) -> str:
    if soil_moisture_pct < 25:
        return "irrigation_needed"
    if soil_moisture_pct < 40 and rain_probability_pct < 30:
        return "monitor"
    return "not_needed"


def _crop_health_score(soil_moisture_pct: float, soil_ph: float, pest_risk: str, disease_probability_pct: float) -> float:
    score = 100.0
    if soil_moisture_pct < 20 or soil_moisture_pct > 90:
        score -= 20
    elif soil_moisture_pct < 30:
        score -= 10
    if soil_ph < 5.5 or soil_ph > 7.8:
        score -= 15
    score -= {"low": 0, "medium": 10, "high": 25}[pest_risk]
    score -= disease_probability_pct * 0.3
    return round(max(0.0, min(100.0, score)), 1)


def recompute_farm_twin(db: Session, farm: Farm) -> DigitalTwinState:
    latest_reading = (
        db.query(SensorReading)
        .filter(SensorReading.farm_id == farm.id)
        .order_by(desc(SensorReading.recorded_at))
        .first()
    )
    latest_weather = (
        db.query(WeatherSnapshot)
        .filter(WeatherSnapshot.farm_id == farm.id)
        .order_by(desc(WeatherSnapshot.recorded_at))
        .first()
    )
    active_crop = (
        db.query(Crop)
        .filter(Crop.farm_id == farm.id, Crop.status == "active")
        .order_by(desc(Crop.planting_date))
        .first()
    )

    twin = db.query(DigitalTwinState).filter(DigitalTwinState.farm_id == farm.id).first()
    if not twin:
        twin = DigitalTwinState(farm_id=farm.id, disease_probability_pct=0.0, fertilizer_status="on_schedule")
        db.add(twin)

    if not latest_reading:
        # No sensor data yet -- leave defaults, just stamp the update time so
        # the frontend can show "awaiting first reading" instead of stale data.
        twin.updated_at = datetime.now(timezone.utc)
        db.commit()
        return twin

    pest_risk = _pest_risk(latest_reading.humidity_pct, latest_reading.air_temperature_c)
    rain_probability = latest_weather.rain_probability_pct if latest_weather else 0.0
    disease_probability = twin.disease_probability_pct  # left as-is until a disease detection lands

    twin.crop_growth_stage = _estimate_growth_stage(active_crop)
    twin.soil_moisture_pct = latest_reading.soil_moisture_pct
    twin.weather_condition = (
        f"{latest_weather.temperature_c:.1f}°C, {latest_weather.humidity_pct:.0f}% humidity"
        if latest_weather
        else "no weather data yet"
    )
    twin.pest_risk = pest_risk
    twin.irrigation_status = _irrigation_status(latest_reading.soil_moisture_pct, rain_probability)
    twin.fertilizer_status = twin.fertilizer_status or "on_schedule"
    twin.water_usage_liters = round(max(0.0, (60 - latest_reading.soil_moisture_pct)) * farm.area_hectares * 10, 1)
    twin.crop_health_score = _crop_health_score(
        latest_reading.soil_moisture_pct, latest_reading.soil_ph, pest_risk, disease_probability
    )
    twin.updated_at = datetime.now(timezone.utc)
    twin.details = {
        "last_sensor_reading_at": latest_reading.recorded_at.isoformat(),
        "last_weather_snapshot_at": latest_weather.recorded_at.isoformat() if latest_weather else None,
        "active_crop": active_crop.name if active_crop else None,
    }

    db.commit()
    db.refresh(twin)

    evaluate_alerts_for_farm(db, farm, latest_reading, latest_weather, twin)
    return twin


def recompute_all_twins() -> None:
    db = SessionLocal()
    try:
        farms = db.query(Farm).all()
        for farm in farms:
            recompute_farm_twin(db, farm)
        if farms:
            logger.info("Recomputed digital twin state for %d farm(s)", len(farms))
    finally:
        db.close()
