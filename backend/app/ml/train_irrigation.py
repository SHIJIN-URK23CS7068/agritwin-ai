"""Trains the irrigation-requirement regressor.
Run from backend/: python -m app.ml.train_irrigation
"""

import json
from pathlib import Path

import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

from app.ml.data_gen import generate_irrigation_dataset

ARTIFACTS_DIR = Path(__file__).parent / "artifacts"
FEATURE_COLUMNS = ["soil_moisture_pct", "soil_temperature_c", "air_temperature_c", "humidity_pct", "rainfall_mm", "growth_stage_factor"]


def main() -> None:
    ARTIFACTS_DIR.mkdir(exist_ok=True)
    df = generate_irrigation_dataset()

    X = df[FEATURE_COLUMNS]
    y = df["irrigation_liters_per_sqm"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestRegressor(n_estimators=200, max_depth=10, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)

    joblib.dump(model, ARTIFACTS_DIR / "irrigation.pkl")
    with open(ARTIFACTS_DIR / "irrigation_metrics.json", "w") as f:
        json.dump({"mae_liters_per_sqm": mae, "r2": r2, "note": "trained on domain-informed synthetic data, see app/ml/data_gen.py"}, f, indent=2)

    print(f"Irrigation model trained. MAE: {mae:.3f} L/sqm, R2: {r2:.3f}")


if __name__ == "__main__":
    main()
