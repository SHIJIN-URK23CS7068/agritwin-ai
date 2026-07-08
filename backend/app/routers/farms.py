from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.crop import Crop
from app.models.farm import Farm
from app.models.user import User
from app.schemas.farm import CropCreate, CropOut, FarmCreate, FarmOut
from app.security import get_current_user

router = APIRouter(prefix="/api/farms", tags=["farms"])


def _get_owned_farm(farm_id: int, current_user: User, db: Session) -> Farm:
    farm = db.get(Farm, farm_id)
    if not farm or farm.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm


@router.post("", response_model=FarmOut, status_code=201)
def create_farm(payload: FarmCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    farm = Farm(owner_id=current_user.id, **payload.model_dump())
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return farm


@router.get("", response_model=list[FarmOut])
def list_farms(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Farm).filter(Farm.owner_id == current_user.id).all()


@router.get("/{farm_id}", response_model=FarmOut)
def get_farm(farm_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _get_owned_farm(farm_id, current_user, db)


@router.delete("/{farm_id}", status_code=204)
def delete_farm(farm_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    farm = _get_owned_farm(farm_id, current_user, db)
    db.delete(farm)
    db.commit()


@router.post("/{farm_id}/crops", response_model=CropOut, status_code=201)
def add_crop(farm_id: int, payload: CropCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get_owned_farm(farm_id, current_user, db)
    crop = Crop(farm_id=farm_id, **payload.model_dump())
    db.add(crop)
    db.commit()
    db.refresh(crop)
    return crop


@router.get("/{farm_id}/crops", response_model=list[CropOut])
def list_crops(farm_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    _get_owned_farm(farm_id, current_user, db)
    return db.query(Crop).filter(Crop.farm_id == farm_id).all()
