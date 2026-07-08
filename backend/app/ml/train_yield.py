"""Trains the yield-prediction regressor.
Run from backend/: python -m app.ml.train_yield
"""

import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

from app.ml.data_gen import CROP_BASE_YIELD_T_PER_HA, generate_yield_dataset

ARTIFACTS_DIR = Path(__file__).parent / "artifacts"
NUMERIC_FEATURES = ["area_hectares", "soil_ph", "avg_temperature_c", "total_rainfall_mm", "fertilizer_kg_per_hectare"]


def main() -> None:
    ARTIFACTS_DIR.mkdir(exist_ok=True)
    df = generate_yield_dataset()

    crop_list = sorted(CROP_BASE_YIELD_T_PER_HA.keys())
    crop_dummies = pd.get_dummies(df["crop"], prefix="crop")
    for crop in crop_list:
        col = f"crop_{crop}"
        if col not in crop_dummies:
            crop_dummies[col] = 0
    crop_dummies = crop_dummies[[f"crop_{c}" for c in crop_list]]

    X = pd.concat([df[NUMERIC_FEATURES], crop_dummies], axis=1)
    y = df["yield_tonnes_per_hectare"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = RandomForestRegressor(n_estimators=250, max_depth=14, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)

    joblib.dump({"model": model, "crop_list": crop_list, "feature_columns": list(X.columns)}, ARTIFACTS_DIR / "yield.pkl")
    with open(ARTIFACTS_DIR / "yield_metrics.json", "w") as f:
        json.dump({"mae_t_per_ha": mae, "r2": r2, "note": "trained on domain-informed synthetic data, see app/ml/data_gen.py"}, f, indent=2)

    print(f"Yield model trained. MAE: {mae:.3f} t/ha, R2: {r2:.3f}")


if __name__ == "__main__":
    main()
