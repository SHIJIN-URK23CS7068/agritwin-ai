from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.digital_twin import DigitalTwinState
from app.models.farm import Farm
from app.models.user import User
from app.schemas.digital_twin import DigitalTwinStateOut
from app.security import get_current_user
from app.services.digital_twin_engine import recompute_farm_twin

router = APIRouter(prefix="/api/farms/{farm_id}/digital-twin", tags=["digital-twin"])


def _assert_owns_farm(farm_id: int, current_user: User, db: Session) -> Farm:
    farm = db.get(Farm, farm_id)
    if not farm or farm.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm


@router.get("", response_model=DigitalTwinStateOut)
def get_digital_twin(farm_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _assert_owns_farm(farm_id, current_user, db)
    twin = db.query(DigitalTwinState).filter(DigitalTwinState.farm_id == farm_id).first()
    if not twin:
        raise HTTPException(status_code=404, detail="Digital twin not yet initialized for this farm")
    return twin


@router.post("/refresh", response_model=DigitalTwinStateOut)
def refresh_digital_twin(farm_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Force an immediate recompute instead of waiting for the next scheduled tick -- useful right after a demo action (e.g. just posted a sensor reading) and for the test suite."""
    farm = _assert_owns_farm(farm_id, current_user, db)
    return recompute_farm_twin(db, farm)
