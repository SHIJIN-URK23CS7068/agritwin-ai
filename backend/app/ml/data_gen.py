"""Synthetic-but-agronomically-informed training data generators.

No real historical crop/irrigation/yield dataset was available to source
for this MVP, so these generators sample from published-typical requirement
ranges per crop (N-P-K, temperature, humidity, soil pH, rainfall) the same
way AgriCompound's early dataset work was built: clearly disclosed as
heuristic/reference-range data, not measured field data, so accuracy
numbers reported for these models must be framed as "learned the intended
heuristic," not "validated against real farm outcomes."
"""

import numpy as np
import pandas as pd

RNG_SEED = 42

# Approximate typical requirement ranges per crop. Deliberately coarse --
# these stand in for domain knowledge, not a measured dataset.
CROP_REQUIREMENTS = {
    "rice": dict(n=(80, 120), p=(40, 60), k=(40, 60), temp=(20, 35), humidity=(70, 90), ph=(5.5, 7.0), rainfall=(150, 300)),
    "wheat": dict(n=(60, 100), p=(30, 50), k=(20, 40), temp=(10, 25), humidity=(40, 60), ph=(6.0, 7.5), rainfall=(50, 100)),
    "maize": dict(n=(80, 120), p=(40, 60), k=(20, 40), temp=(18, 27), humidity=(50, 70), ph=(5.8, 7.0), rainfall=(60, 110)),
    "cotton": dict(n=(60, 100), p=(20, 40), k=(20, 40), temp=(21, 30), humidity=(50, 70), ph=(5.8, 8.0), rainfall=(60, 100)),
    "sugarcane": dict(n=(100, 150), p=(50, 70), k=(50, 80), temp=(21, 32), humidity=(65, 85), ph=(6.0, 7.5), rainfall=(150, 250)),
    "groundnut": dict(n=(20, 40), p=(40, 60), k=(40, 60), temp=(22, 30), humidity=(50, 70), ph=(6.0, 6.5), rainfall=(50, 125)),
    "chickpea": dict(n=(20, 40), p=(40, 60), k=(20, 40), temp=(15, 25), humidity=(30, 50), ph=(6.0, 7.5), rainfall=(40, 70)),
    "mustard": dict(n=(60, 90), p=(30, 50), k=(20, 40), temp=(10, 25), humidity=(30, 50), ph=(6.0, 7.5), rainfall=(30, 60)),
    "banana": dict(n=(100, 150), p=(60, 90), k=(150, 200), temp=(22, 32), humidity=(70, 90), ph=(6.0, 7.5), rainfall=(100, 200)),
    "coconut": dict(n=(40, 70), p=(20, 40), k=(60, 100), temp=(25, 32), humidity=(70, 90), ph=(5.5, 7.0), rainfall=(130, 250)),
}

# Rough base yield potential (tonnes/hectare) under ideal conditions, used only
# to shape the synthetic yield-regression target.
CROP_BASE_YIELD_T_PER_HA = {
    "rice": 4.5, "wheat": 3.2, "maize": 5.5, "cotton": 1.8, "sugarcane": 70.0,
    "groundnut": 1.8, "chickpea": 1.2, "mustard": 1.4, "banana": 35.0, "coconut": 8.0,
}


def _sample_range(low: float, high: float, n: int, rng: np.random.Generator) -> np.ndarray:
    mean = (low + high) / 2
    std = (high - low) / 4
    return np.clip(rng.normal(mean, std, n), low - std, high + std)


def generate_crop_recommendation_dataset(samples_per_crop: int = 150, seed: int = RNG_SEED) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    for crop, req in CROP_REQUIREMENTS.items():
        n = _sample_range(*req["n"], samples_per_crop, rng)
        p = _sample_range(*req["p"], samples_per_crop, rng)
        k = _sample_range(*req["k"], samples_per_crop, rng)
        temp = _sample_range(*req["temp"], samples_per_crop, rng)
        humidity = _sample_range(*req["humidity"], samples_per_crop, rng)
        ph = _sample_range(*req["ph"], samples_per_crop, rng)
        rainfall = _sample_range(*req["rainfall"], samples_per_crop, rng)
        for i in range(samples_per_crop):
            rows.append(dict(
                nitrogen=round(float(n[i]), 1), phosphorus=round(float(p[i]), 1), potassium=round(float(k[i]), 1),
                temperature_c=round(float(temp[i]), 1), humidity_pct=round(float(humidity[i]), 1),
                soil_ph=round(float(ph[i]), 2), rainfall_mm=round(float(rainfall[i]), 1), crop=crop,
            ))
    return pd.DataFrame(rows).sample(frac=1.0, random_state=seed).reset_index(drop=True)


def generate_irrigation_dataset(n_samples: int = 3000, seed: int = RNG_SEED) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    soil_moisture = rng.uniform(5, 90, n_samples)
    soil_temp = rng.uniform(10, 40, n_samples)
    air_temp = rng.uniform(10, 42, n_samples)
    humidity = rng.uniform(20, 95, n_samples)
    rainfall = rng.exponential(3.0, n_samples).clip(0, 40)
    stage_factor = rng.choice([0.6, 1.0, 1.2, 0.8], n_samples)  # seedling/vegetative/flowering/maturing

    # Underlying heuristic the regressor is meant to recover: irrigate more
    # when soil is dry, it's hot, humidity is low, and it hasn't rained.
    liters_per_sqm = (
        stage_factor * np.clip((60 - soil_moisture), 0, None) * 0.15
        + np.clip((air_temp - 25), 0, None) * 0.1
        - rainfall * 0.3
        - np.clip((humidity - 60), 0, None) * 0.05
    )
    liters_per_sqm = np.clip(liters_per_sqm + rng.normal(0, 0.4, n_samples), 0, None)

    return pd.DataFrame(dict(
        soil_moisture_pct=soil_moisture.round(1), soil_temperature_c=soil_temp.round(1),
        air_temperature_c=air_temp.round(1), humidity_pct=humidity.round(1), rainfall_mm=rainfall.round(1),
        growth_stage_factor=stage_factor, irrigation_liters_per_sqm=liters_per_sqm.round(2),
    ))


def generate_yield_dataset(n_samples: int = 3000, seed: int = RNG_SEED) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    crops = list(CROP_BASE_YIELD_T_PER_HA.keys())
    crop_choices = rng.choice(crops, n_samples)
    area_ha = rng.uniform(0.5, 10.0, n_samples)
    soil_ph = rng.uniform(4.5, 8.5, n_samples)
    avg_temp = rng.uniform(10, 38, n_samples)
    total_rainfall = rng.uniform(20, 300, n_samples)
    fertilizer = rng.uniform(0, 200, n_samples)

    base_yield = np.array([CROP_BASE_YIELD_T_PER_HA[c] for c in crop_choices])
    ph_penalty = 1 - np.clip(np.abs(soil_ph - 6.5) / 4, 0, 0.5)
    rainfall_factor = 1 - np.clip(np.abs(total_rainfall - 150) / 300, 0, 0.4)
    fertilizer_factor = 0.7 + 0.3 * np.clip(fertilizer / 150, 0, 1)

    yield_t_per_ha = base_yield * ph_penalty * rainfall_factor * fertilizer_factor
    yield_t_per_ha = np.clip(yield_t_per_ha + rng.normal(0, base_yield * 0.05), 0, None)

    return pd.DataFrame(dict(
        crop=crop_choices, area_hectares=area_ha.round(2), soil_ph=soil_ph.round(2),
        avg_temperature_c=avg_temp.round(1), total_rainfall_mm=total_rainfall.round(1),
        fertilizer_kg_per_hectare=fertilizer.round(1), yield_tonnes_per_hectare=yield_t_per_ha.round(2),
    ))
