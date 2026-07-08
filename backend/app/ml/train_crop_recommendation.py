"""Trains the crop recommendation classifier and saves it to app/ml/artifacts/.
Run from backend/: python -m app.ml.train_crop_recommendation
"""

import json
from pathlib import Path

import joblib
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split

from app.ml.data_gen import generate_crop_recommendation_dataset

ARTIFACTS_DIR = Path(__file__).parent / "artifacts"
FEATURE_COLUMNS = ["nitrogen", "phosphorus", "potassium", "temperature_c", "humidity_pct", "soil_ph", "rainfall_mm"]


def main() -> None:
    ARTIFACTS_DIR.mkdir(exist_ok=True)
    df = generate_crop_recommendation_dataset()

    X = df[FEATURE_COLUMNS]
    y = df["crop"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    model = RandomForestClassifier(n_estimators=200, max_depth=12, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    report = classification_report(y_test, y_pred, output_dict=True)

    joblib.dump(model, ARTIFACTS_DIR / "crop_recommendation.pkl")
    with open(ARTIFACTS_DIR / "crop_recommendation_metrics.json", "w") as f:
        json.dump({"accuracy": accuracy, "report": report, "note": "trained on domain-informed synthetic data, see app/ml/data_gen.py"}, f, indent=2)

    print(f"Crop recommendation model trained. Test accuracy: {accuracy:.3f}")


if __name__ == "__main__":
    main()
