from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.alert import Alert
from app.models.farm import Farm
from app.models.user import User
from app.schemas.alert import AlertOut
from app.security import get_current_user

router = APIRouter(prefix="/api/farms/{farm_id}/alerts", tags=["alerts"])


def _assert_owns_farm(farm_id: int, current_user: User, db: Session) -> Farm:
    farm = db.get(Farm, farm_id)
    if not farm or farm.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm


@router.get("", response_model=list[AlertOut])
def list_alerts(
    farm_id: int,
    unread_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _assert_owns_farm(farm_id, current_user, db)
    query = db.query(Alert).filter(Alert.farm_id == farm_id)
    if unread_only:
        query = query.filter(Alert.is_read == False)  # noqa: E712
    return query.order_by(desc(Alert.created_at)).limit(200).all()


@router.post("/{alert_id}/read", response_model=AlertOut)
def mark_alert_read(
    farm_id: int,
    alert_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _assert_owns_farm(farm_id, current_user, db)
    alert = db.get(Alert, alert_id)
    if not alert or alert.farm_id != farm_id:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_read = True
    db.commit()
    db.refresh(alert)
    return alert
