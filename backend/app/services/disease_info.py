"""Static agronomic reference info per disease class the CNN can predict.
Keyed by the exact PlantVillage folder/class name so it lines up directly
with the model's class list (see app/ml/artifacts/disease_cnn_metrics.json).
"""

DISEASE_INFO = {
    "Tomato___Bacterial_spot": dict(
        display_name="Bacterial Spot", severity="moderate",
        recommended_treatment="Apply copper-based bactericide sprays; avoid overhead irrigation to limit spread.",
        prevention_tips="Use certified disease-free seed, rotate crops away from tomato/pepper for 2+ years, avoid working in wet fields.",
    ),
    "Tomato___Early_blight": dict(
        display_name="Early Blight", severity="moderate",
        recommended_treatment="Apply chlorothalonil or mancozeb-based fungicide at first sign of lesions; remove infected lower leaves.",
        prevention_tips="Mulch soil to reduce spore splash, stake plants for airflow, rotate crops annually.",
    ),
    "Tomato___Late_blight": dict(
        display_name="Late Blight", severity="severe",
        recommended_treatment="Apply a systemic fungicide (e.g. metalaxyl-based) immediately; remove and destroy infected plants to prevent field-wide spread.",
        prevention_tips="Avoid overhead watering, ensure good drainage, plant resistant varieties where available.",
    ),
    "Tomato___Leaf_Mold": dict(
        display_name="Leaf Mold", severity="mild",
        recommended_treatment="Improve ventilation (especially in greenhouses/polyhouses); apply a protectant fungicide if humidity stays high.",
        prevention_tips="Reduce humidity around foliage, avoid leaf wetness overnight, space plants for airflow.",
    ),
    "Tomato___Septoria_leaf_spot": dict(
        display_name="Septoria Leaf Spot", severity="moderate",
        recommended_treatment="Remove and destroy affected leaves; apply a labeled fungicide on a 7-10 day schedule during wet weather.",
        prevention_tips="Rotate crops, avoid overhead irrigation, clear old plant debris after harvest.",
    ),
    "Tomato___Spider_mites Two-spotted_spider_mite": dict(
        display_name="Two-Spotted Spider Mite", severity="moderate",
        recommended_treatment="Apply miticide or insecticidal soap; increase humidity around plants (mites favor hot, dry conditions).",
        prevention_tips="Monitor undersides of leaves regularly, avoid drought stress, encourage predatory mites/beneficial insects.",
    ),
    "Tomato___Target_Spot": dict(
        display_name="Target Spot", severity="moderate",
        recommended_treatment="Apply a labeled fungicide (chlorothalonil or azoxystrobin-based); remove heavily infected foliage.",
        prevention_tips="Improve air circulation, avoid excess nitrogen fertilization, rotate crops.",
    ),
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus": dict(
        display_name="Yellow Leaf Curl Virus", severity="severe",
        recommended_treatment="No cure once infected -- remove and destroy infected plants; control whitefly vector with insecticide/sticky traps.",
        prevention_tips="Use whitefly-resistant/virus-resistant varieties, insect-proof nursery netting, control weeds that host whiteflies.",
    ),
    "Tomato___Tomato_mosaic_virus": dict(
        display_name="Tomato Mosaic Virus", severity="severe",
        recommended_treatment="No chemical cure -- remove and destroy infected plants; disinfect tools between plants (virus spreads by contact).",
        prevention_tips="Use certified virus-free seed/transplants, wash hands and tools between handling plants, control aphids.",
    ),
    "Tomato___healthy": dict(
        display_name="Healthy", severity="none",
        recommended_treatment="No treatment needed.",
        prevention_tips="Maintain regular watering, balanced fertilization, and routine monitoring to keep the plant disease-free.",
    ),
}


def get_disease_info(class_name: str) -> dict:
    return DISEASE_INFO.get(class_name, dict(
        display_name=class_name, severity="unknown",
        recommended_treatment="Consult a local agricultural extension officer for this condition.",
        prevention_tips="Maintain good field hygiene and crop rotation.",
    ))
