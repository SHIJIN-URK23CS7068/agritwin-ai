from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CropRecommendationRequest(BaseModel):
    nitrogen: float
    phosphorus: float
    potassium: float
    temperature_c: float
    humidity_pct: float
    soil_ph: float
    rainfall_mm: float


class CropRecommendationOut(BaseModel):
    recommended_crop: str
    confidence_pct: float
    top3: list[dict]


class IrrigationRequest(BaseModel):
    soil_moisture_pct: float
    soil_temperature_c: float
    air_temperature_c: float
    humidity_pct: float
    rainfall_mm: float
    crop_growth_stage: str = "vegetative"


class IrrigationOut(BaseModel):
    irrigation_needed: bool
    recommended_liters_per_sqm: float
    reason: str


class YieldRequest(BaseModel):
    crop: str
    area_hectares: float
    soil_ph: float
    avg_temperature_c: float
    total_rainfall_mm: float
    fertilizer_kg_per_hectare: float


class YieldOut(BaseModel):
    predicted_yield_tonnes_per_hectare: float
    predicted_total_tonnes: float


class RecommendationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    farm_id: int
    recommendation_type: str
    payload: dict
    created_at: datetime
