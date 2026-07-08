"""Threshold-rule alert engine. Runs right after each digital twin recompute
(same tick) so alerts stay in sync with the state that triggered them. Each
call only creates an alert for a condition if an unread alert of the same
type doesn't already exist for the farm -- otherwise every 60s recompute
would spam duplicate alerts for a condition that hasn't changed.
"""

import logging

from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.digital_twin import DigitalTwinState
from app.models.farm import Farm
from app.models.sensor import SensorReading
from app.models.weather import WeatherSnapshot

logger = logging.getLogger("cloud.alerts")

FROST_RISK_TEMP_C = 4.0
HEAVY_RAINFALL_MM = 30.0
LOW_MOISTURE_PCT = 20.0
HIGH_PEST_RISK_HUMIDITY = 85.0


def _has_unread_alert_of_type(db: Session, farm_id: int, alert_type: str) -> bool:
    return (
        db.query(Alert)
        .filter(Alert.farm_id == farm_id, Alert.alert_type == alert_type, Alert.is_read == False)  # noqa: E712
        .first()
        is not None
    )


def _create_alert(db: Session, farm_id: int, alert_type: str, severity: str, message: str) -> None:
    if _has_unread_alert_of_type(db, farm_id, alert_type):
        return
    db.add(Alert(farm_id=farm_id, alert_type=alert_type, severity=severity, message=message))
    logger.info("[farm %s] new alert (%s): %s", farm_id, alert_type, message)


def evaluate_alerts_for_farm(
    db: Session,
    farm: Farm,
    latest_reading: SensorReading | None,
    latest_weather: WeatherSnapshot | None,
    twin: DigitalTwinState | None,
) -> None:
    if latest_reading:
        if latest_reading.soil_moisture_pct < LOW_MOISTURE_PCT:
            _create_alert(
                db, farm.id, "low_soil_moisture", "warning",
                f"Soil moisture is {latest_reading.soil_moisture_pct}%, below the {LOW_MOISTURE_PCT}% threshold -- irrigation recommended.",
            )
        if latest_reading.rainfall_mm >= HEAVY_RAINFALL_MM:
            _create_alert(
                db, farm.id, "heavy_rainfall", "warning",
                f"Heavy rainfall recorded: {latest_reading.rainfall_mm}mm -- check for waterlogging/drainage.",
            )
        if latest_reading.air_temperature_c <= FROST_RISK_TEMP_C:
            _create_alert(
                db, farm.id, "frost_risk", "critical",
                f"Air temperature dropped to {latest_reading.air_temperature_c}°C -- frost risk, consider crop protection.",
            )

    if twin and twin.pest_risk == "high":
        _create_alert(
            db, farm.id, "pest_outbreak_risk", "warning",
            "Warm and humid conditions are currently favorable for pests/fungal pressure -- inspect crops.",
        )

    db.commit()


def record_disease_alert(db: Session, farm_id: int, disease_name: str, confidence_pct: float, severity: str) -> None:
    if severity == "none":
        return
    _create_alert(
        db, farm_id, "disease_detected", "critical" if severity == "severe" else "warning",
        f"Possible {disease_name} detected ({confidence_pct:.1f}% confidence, severity: {severity}) -- see disease detection history for treatment advice.",
    )
    db.commit()
