"""Lazily loads trained model artifacts once per process and hands back
ready-to-use predictors. Import this from services/routers instead of
touching joblib/torch loading directly."""

import logging
from pathlib import Path

import joblib
import timm
import torch
from PIL import Image
from torchvision import transforms

logger = logging.getLogger("ml.registry")

ARTIFACTS_DIR = Path(__file__).parent / "artifacts"
FEATURE_COLUMNS_CROP = ["nitrogen", "phosphorus", "potassium", "temperature_c", "humidity_pct", "soil_ph", "rainfall_mm"]
FEATURE_COLUMNS_IRRIGATION = ["soil_moisture_pct", "soil_temperature_c", "air_temperature_c", "humidity_pct", "rainfall_mm", "growth_stage_factor"]

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]

_INFERENCE_TRANSFORM = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
])


class _Registry:
    def __init__(self) -> None:
        self._crop_model = None
        self._irrigation_model = None
        self._yield_bundle = None
        self._disease_model = None
        self._disease_classes: list[str] = []

    def _load(self, name: str):
        path = ARTIFACTS_DIR / name
        if not path.exists():
            raise FileNotFoundError(
                f"Model artifact {name} not found -- run the corresponding app.ml.train_* script first."
            )
        return joblib.load(path)

    @property
    def crop_model(self):
        if self._crop_model is None:
            self._crop_model = self._load("crop_recommendation.pkl")
        return self._crop_model

    @property
    def irrigation_model(self):
        if self._irrigation_model is None:
            self._irrigation_model = self._load("irrigation.pkl")
        return self._irrigation_model

    @property
    def yield_bundle(self):
        if self._yield_bundle is None:
            self._yield_bundle = self._load("yield.pkl")
        return self._yield_bundle

    def _load_disease_model(self):
        path = ARTIFACTS_DIR / "disease_cnn.pt"
        if not path.exists():
            raise FileNotFoundError("disease_cnn.pt not found -- run app.ml.train_disease_cnn first.")
        checkpoint = torch.load(path, map_location="cpu")
        classes = checkpoint["classes"]
        model = timm.create_model(checkpoint["model_name"], pretrained=False, num_classes=len(classes))
        model.load_state_dict(checkpoint["model_state_dict"])
        model.eval()
        return model, classes

    def predict_disease(self, image: Image.Image) -> tuple[str, float, dict[str, float]]:
        if self._disease_model is None:
            self._disease_model, self._disease_classes = self._load_disease_model()

        tensor = _INFERENCE_TRANSFORM(image.convert("RGB")).unsqueeze(0)
        with torch.inference_mode():
            logits = self._disease_model(tensor)
            probs = torch.softmax(logits, dim=1).squeeze(0)

        top_idx = int(torch.argmax(probs).item())
        predicted_class = self._disease_classes[top_idx]
        confidence = float(probs[top_idx].item()) * 100
        all_probs = {cls: float(probs[i].item()) * 100 for i, cls in enumerate(self._disease_classes)}
        return predicted_class, confidence, all_probs


registry = _Registry()
