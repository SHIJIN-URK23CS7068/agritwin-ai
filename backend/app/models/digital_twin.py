from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, ForeignKey, JSON, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class DigitalTwinState(Base):
    """The live virtual model of one farm. One row per farm, overwritten on
    every recompute cycle (history is preserved separately via SensorReading /
    WeatherSnapshot / Alert rows, so this table only needs to hold the
    latest snapshot)."""

    __tablename__ = "digital_twin_states"

    id: Mapped[int] = mapped_column(primary_key=True)
    farm_id: Mapped[int] = mapped_column(ForeignKey("farms.id"), unique=True, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    crop_growth_stage: Mapped[str] = mapped_column(String(64), default="unknown")
    soil_moisture_pct: Mapped[float] = mapped_column(Float, default=0.0)
    weather_condition: Mapped[str] = mapped_column(String(64), default="unknown")
    pest_risk: Mapped[str] = mapped_column(String(16), default="low")  # low | medium | high
    disease_probability_pct: Mapped[float] = mapped_column(Float, default=0.0)
    irrigation_status: Mapped[str] = mapped_column(String(32), default="not_needed")
    fertilizer_status: Mapped[str] = mapped_column(String(32), default="on_schedule")
    water_usage_liters: Mapped[float] = mapped_column(Float, default=0.0)
    crop_health_score: Mapped[float] = mapped_column(Float, default=100.0)  # 0-100

    details: Mapped[dict] = mapped_column(JSON, default=dict)

    farm: Mapped["Farm"] = relationship()
