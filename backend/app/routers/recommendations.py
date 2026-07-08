import io

import pandas as pd
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.database import get_db
from app.ml.data_gen import CROP_BASE_YIELD_T_PER_HA
from app.ml.registry import FEATURE_COLUMNS_CROP, FEATURE_COLUMNS_IRRIGATION, registry
from app.models.disease import DiseaseDetection
from app.models.farm import Farm
from app.models.recommendation import Recommendation
from app.models.user import User
from app.schemas.recommendation import (
    CropRecommendationOut,
    CropRecommendationRequest,
    IrrigationOut,
    IrrigationRequest,
    RecommendationOut,
    YieldOut,
    YieldRequest,
)
from app.security import get_current_user
from app.services.alerts_service import record_disease_alert
from app.services.disease_info import get_disease_info

router = APIRouter(prefix="/api/farms/{farm_id}", tags=["recommendations"])


def _assert_owns_farm(farm_id: int, current_user: User, db: Session) -> Farm:
    farm = db.get(Farm, farm_id)
    if not farm or farm.owner_id != current_user.id:
        raise HTTPException(status_code=404, detail="Farm not found")
    return farm


@router.post("/recommendations/crop", response_model=CropRecommendationOut)
def recommend_crop(
    farm_id: int,
    payload: CropRecommendationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _assert_owns_farm(farm_id, current_user, db)
    model = registry.crop_model

    row = {
        "nitrogen": payload.nitrogen, "phosphorus": payload.phosphorus, "potassium": payload.potassium,
        "temperature_c": payload.temperature_c, "humidity_pct": payload.humidity_pct,
        "soil_ph": payload.soil_ph, "rainfall_mm": payload.rainfall_mm,
    }
    X = pd.DataFrame([row])[FEATURE_COLUMNS_CROP]
    probs = model.predict_proba(X)[0]
    classes = model.classes_
    ranked = sorted(zip(classes, probs), key=lambda x: x[1], reverse=True)

    top_crop, top_prob = ranked[0]
    top3 = [{"crop": c, "confidence_pct": round(p * 100, 1)} for c, p in ranked[:3]]

    db.add(Recommendation(farm_id=farm_id, recommendation_type="crop", payload={"input": row, "top3": top3}))
    db.commit()

    return CropRecommendationOut(recommended_crop=top_crop, confidence_pct=round(top_prob * 100, 1), top3=top3)


@router.post("/recommendations/irrigation", response_model=IrrigationOut)
def recommend_irrigation(
    farm_id: int,
    payload: IrrigationRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _assert_owns_farm(farm_id, current_user, db)
    model = registry.irrigation_model

    stage_factor_map = {"seedling": 0.6, "vegetative": 1.0, "flowering": 1.2, "maturing": 0.8}
    stage_factor = stage_factor_map.get(payload.crop_growth_stage, 1.0)

    row = {
        "soil_moisture_pct": payload.soil_moisture_pct, "soil_temperature_c": payload.soil_temperature_c,
        "air_temperature_c": payload.air_temperature_c, "humidity_pct": payload.humidity_pct,
        "rainfall_mm": payload.rainfall_mm, "growth_stage_factor": stage_factor,
    }
    X = pd.DataFrame([row])[FEATURE_COLUMNS_IRRIGATION]
    liters = max(0.0, float(model.predict(X)[0]))
    needed = liters > 0.5

    reason = (
        f"Soil moisture {payload.soil_moisture_pct}%, air temp {payload.air_temperature_c}C, "
        f"humidity {payload.humidity_pct}% -> model estimates {liters:.2f} L/sqm needed"
    )

    db.add(Recommendation(farm_id=farm_id, recommendation_type="irrigation", payload={"input": row, "liters_per_sqm": liters}))
    db.commit()

    return IrrigationOut(irrigation_needed=needed, recommended_liters_per_sqm=round(liters, 2), reason=reason)


@router.post("/recommendations/yield", response_model=YieldOut)
def predict_yield(
    farm_id: int,
    payload: YieldRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    farm = _assert_owns_farm(farm_id, current_user, db)
    bundle = registry.yield_bundle
    model, crop_list, feature_columns = bundle["model"], bundle["crop_list"], bundle["feature_columns"]

    if payload.crop not in crop_list:
        raise HTTPException(status_code=400, detail=f"Unknown crop '{payload.crop}'. Supported: {crop_list}")

    row = {
        "area_hectares": payload.area_hectares, "soil_ph": payload.soil_ph,
        "avg_temperature_c": payload.avg_temperature_c, "total_rainfall_mm": payload.total_rainfall_mm,
        "fertilizer_kg_per_hectare": payload.fertilizer_kg_per_hectare,
    }
    for crop in crop_list:
        row[f"crop_{crop}"] = 1 if crop == payload.crop else 0

    X = pd.DataFrame([row])[feature_columns]
    yield_per_ha = max(0.0, float(model.predict(X)[0]))
    total_yield = yield_per_ha * payload.area_hectares

    db.add(Recommendation(farm_id=farm_id, recommendation_type="yield", payload={"input": row, "yield_tonnes_per_hectare": yield_per_ha}))
    db.commit()

    return YieldOut(predicted_yield_tonnes_per_hectare=round(yield_per_ha, 2), predicted_total_tonnes=round(total_yield, 2))


@router.get("/recommendations", response_model=list[RecommendationOut])
def list_recommendations(
    farm_id: int,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _assert_owns_farm(farm_id, current_user, db)
    return (
        db.query(Recommendation)
        .filter(Recommendation.farm_id == farm_id)
        .order_by(desc(Recommendation.created_at))
        .limit(min(limit, 500))
        .all()
    )


@router.post("/disease-detection")
def detect_disease(
    farm_id: int,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    _assert_owns_farm(farm_id, current_user, db)

    try:
        image = Image.open(io.BytesIO(file.file.read()))
    except UnidentifiedImageError:
        raise HTTPException(status_code=400, detail="Uploaded file is not a valid image")

    predicted_class, confidence, all_probs = registry.predict_disease(image)
    info = get_disease_info(predicted_class)

    detection = DiseaseDetection(
        farm_id=farm_id,
        image_path=file.filename or "uploaded_image",
        disease_name=info["display_name"],
        confidence_pct=round(confidence, 2),
        severity=info["severity"],
        recommended_treatment=info["recommended_treatment"],
        prevention_tips=info["prevention_tips"],
    )
    db.add(detection)
    db.commit()
    db.refresh(detection)

    record_disease_alert(db, farm_id, info["display_name"], confidence, info["severity"])

    return {
        "id": detection.id,
        "disease_name": info["display_name"],
        "confidence_pct": round(confidence, 2),
        "severity": info["severity"],
        "recommended_treatment": info["recommended_treatment"],
        "prevention_tips": info["prevention_tips"],
        "top_predictions": sorted(
            ({"class": get_disease_info(c)["display_name"], "confidence_pct": round(p, 2)} for c, p in all_probs.items()),
            key=lambda x: x["confidence_pct"], reverse=True,
        )[:3],
    }
