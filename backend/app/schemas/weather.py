from datetime import datetime

from pydantic import BaseModel, ConfigDict


class WeatherSnapshotOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    farm_id: int
    recorded_at: datetime
    temperature_c: float
    humidity_pct: float
    rain_probability_pct: float
    wind_speed_kmh: float
    uv_index: float
