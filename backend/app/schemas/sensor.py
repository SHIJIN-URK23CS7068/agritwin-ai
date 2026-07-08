from datetime import datetime

from pydantic import BaseModel, ConfigDict


class SensorReadingIn(BaseModel):
    farm_id: int
    soil_moisture_pct: float
    soil_temperature_c: float
    air_temperature_c: float
    humidity_pct: float
    soil_ph: float
    light_intensity_lux: float
    rainfall_mm: float = 0.0
    source: str = "edge-simulated"
    recorded_at: datetime | None = None


class SensorReadingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    farm_id: int
    recorded_at: datetime
    soil_moisture_pct: float
    soil_temperature_c: float
    air_temperature_c: float
    humidity_pct: float
    soil_ph: float
    light_intensity_lux: float
    rainfall_mm: float
    source: str
