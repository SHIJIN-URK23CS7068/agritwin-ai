"""Downloads a small, fixed-size subset of the public PlantVillage dataset
(10 Tomato disease/healthy classes) directly from its canonical GitHub repo,
so the disease-detection CNN trains on real photographed leaves rather than
synthetic data. Deliberately small per class (fast CPU training, appropriate
for an MVP) -- disclose this limited scope in the paper/report, don't claim
full-PlantVillage-scale coverage.

Run from backend/: python -m app.ml.download_disease_dataset
"""

import time
from pathlib import Path

import httpx

REPO = "spMohanty/PlantVillage-Dataset"
RAW_BASE = f"https://raw.githubusercontent.com/{REPO}/master/raw/color"
API_BASE = f"https://api.github.com/repos/{REPO}/contents/raw/color"

CLASSES = [
    "Tomato___Bacterial_spot",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Tomato___Septoria_leaf_spot",
    "Tomato___Spider_mites Two-spotted_spider_mite",
    "Tomato___Target_Spot",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    "Tomato___Tomato_mosaic_virus",
    "Tomato___healthy",
]

TRAIN_PER_CLASS = 15
VAL_PER_CLASS = 5

DATASET_DIR = Path(__file__).parent / "artifacts" / "disease_dataset"


def _list_class_files(client: httpx.Client, class_name: str, limit: int) -> list[str]:
    resp = client.get(f"{API_BASE}/{class_name}", params={"per_page": limit})
    resp.raise_for_status()
    entries = resp.json()
    files = sorted(e["name"] for e in entries if e["type"] == "file")
    return files[:limit]


def _download_file(client: httpx.Client, class_name: str, filename: str, dest: Path) -> None:
    if dest.exists():
        return
    url = f"{RAW_BASE}/{class_name}/{filename}"
    for attempt in range(6):
        resp = client.get(url, timeout=30)
        if resp.status_code == 429:
            wait = float(resp.headers.get("Retry-After", 2 * (attempt + 1)))
            print(f"429 rate limited, waiting {wait}s (attempt {attempt + 1})")
            time.sleep(wait)
            continue
        resp.raise_for_status()
        dest.write_bytes(resp.content)
        return
    raise RuntimeError(f"Gave up downloading {url} after repeated 429s")


def main() -> None:
    with httpx.Client(follow_redirects=True) as client:
        for class_name in CLASSES:
            total_needed = TRAIN_PER_CLASS + VAL_PER_CLASS
            filenames = _list_class_files(client, class_name, total_needed)
            if len(filenames) < total_needed:
                print(f"WARNING: only found {len(filenames)} files for {class_name}, expected {total_needed}")

            train_files, val_files = filenames[:TRAIN_PER_CLASS], filenames[TRAIN_PER_CLASS:total_needed]
            for split, split_files in (("train", train_files), ("val", val_files)):
                out_dir = DATASET_DIR / split / class_name
                out_dir.mkdir(parents=True, exist_ok=True)
                for filename in split_files:
                    try:
                        _download_file(client, class_name, filename, out_dir / filename)
                    except (httpx.HTTPStatusError, RuntimeError) as exc:
                        print(f"Skipping {class_name}/{filename}: {exc}")
                    time.sleep(1.0)
            print(f"{class_name}: {len(train_files)} train, {len(val_files)} val")

    print(f"Done. Dataset at {DATASET_DIR}")


if __name__ == "__main__":
    main()
