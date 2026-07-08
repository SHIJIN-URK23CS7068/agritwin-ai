from datetime import datetime

from pydantic import BaseModel, ConfigDict


class DigitalTwinStateOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    farm_id: int
    updated_at: datetime
    crop_growth_stage: str
    soil_moisture_pct: float
    weather_condition: str
    pest_risk: str
    disease_probability_pct: float
    irrigation_status: str
    fertilizer_status: str
    water_usage_liters: float
    crop_health_score: float
    details: dict
