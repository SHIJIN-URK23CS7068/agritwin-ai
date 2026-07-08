from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class DiseaseDetection(Base):
    __tablename__ = "disease_detections"

    id: Mapped[int] = mapped_column(primary_key=True)
    farm_id: Mapped[int] = mapped_column(ForeignKey("farms.id"), nullable=False)
    crop_id: Mapped[int | None] = mapped_column(ForeignKey("crops.id"), nullable=True)
    detected_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    image_path: Mapped[str] = mapped_column(String(512), nullable=False)
    disease_name: Mapped[str] = mapped_column(String(128), nullable=False)
    confidence_pct: Mapped[float] = mapped_column(Float, nullable=False)
    severity: Mapped[str] = mapped_column(String(32), default="unknown")
    recommended_treatment: Mapped[str] = mapped_column(Text, default="")
    prevention_tips: Mapped[str] = mapped_column(Text, default="")

    farm: Mapped["Farm"] = relationship()
