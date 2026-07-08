from fastapi import APIRouter
from sqlalchemy.orm import Session
from fastapi import Depends

from app.database import get_db
from app.models.alert import Alert
from app.models.disease import DiseaseDetection
from app.models.farm import Farm
from app.models.recommendation import Recommendation
from app.models.sensor import SensorReading
from app.models.digital_twin import DigitalTwinState

router = APIRouter(prefix="/api/public", tags=["public"])


@router.get("/stats")
def platform_stats(db: Session = Depends(get_db)):
    """Real aggregate counts from the live database -- used by the landing
    page's animated counters. No auth required, no per-user data exposed,
    only totals. These are honest (if small, during dev/demo) numbers, not
    illustrative placeholders."""
    ai_predictions = db.query(Recommendation).count() + db.query(DiseaseDetection).count()
    return {
        "farms_monitored": db.query(Farm).count(),
        "sensor_readings": db.query(SensorReading).count(),
        "ai_predictions": ai_predictions,
        "digital_twins": db.query(DigitalTwinState).count(),
        "alerts_generated": db.query(Alert).count(),
    }
