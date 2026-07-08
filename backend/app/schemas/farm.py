from datetime import date, datetime

from pydantic import BaseModel, ConfigDict


class FarmCreate(BaseModel):
    name: str
    latitude: float
    longitude: float
    area_hectares: float = 1.0
    soil_type: str = "loam"


class FarmOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    owner_id: int
    name: str
    latitude: float
    longitude: float
    area_hectares: float
    soil_type: str
    created_at: datetime


class CropCreate(BaseModel):
    name: str
    variety: str | None = None
    planting_date: date
    expected_harvest_date: date | None = None


class CropOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    farm_id: int
    name: str
    variety: str | None
    planting_date: date
    expected_harvest_date: date | None
    growth_stage: str
    status: str
