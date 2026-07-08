"""Fine-tunes a lightweight ImageNet-pretrained CNN (MobileNetV3-Small, via
timm) on the small real PlantVillage tomato subset downloaded by
download_disease_dataset.py. Deliberately small dataset/epoch count for fast
CPU training in an MVP -- report the honest validation accuracy, don't
inflate it.

Run from backend/: python -m app.ml.train_disease_cnn
"""

import json
from pathlib import Path

import timm
import torch
from torch import nn, optim
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

DATASET_DIR = Path(__file__).parent / "artifacts" / "disease_dataset"
ARTIFACTS_DIR = Path(__file__).parent / "artifacts"
MODEL_NAME = "mobilenetv3_small_100"
IMG_SIZE = 224
BATCH_SIZE = 16
EPOCHS = 5
LR = 3e-4

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]


def build_dataloaders():
    train_transform = transforms.Compose([
        transforms.Resize((IMG_SIZE, IMG_SIZE)),
        transforms.RandomHorizontalFlip(),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2),
        transforms.ToTensor(),
        transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
    ])
    val_transform = transforms.Compose([
        transforms.Resize((IMG_SIZE, IMG_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
    ])

    train_ds = datasets.ImageFolder(DATASET_DIR / "train", transform=train_transform)
    val_ds = datasets.ImageFolder(DATASET_DIR / "val", transform=val_transform)

    train_loader = DataLoader(train_ds, batch_size=BATCH_SIZE, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_ds, batch_size=BATCH_SIZE, shuffle=False, num_workers=0)
    return train_loader, val_loader, train_ds.classes


def evaluate(model, loader, device) -> float:
    model.eval()
    correct, total = 0, 0
    with torch.inference_mode():
        for images, labels in loader:
            images, labels = images.to(device), labels.to(device)
            preds = model(images).argmax(dim=1)
            correct += (preds == labels).sum().item()
            total += labels.size(0)
    return correct / total if total else 0.0


def main() -> None:
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    train_loader, val_loader, classes = build_dataloaders()
    print(f"Classes ({len(classes)}): {classes}")
    print(f"Train batches: {len(train_loader)}, Val batches: {len(val_loader)}, device: {device}")

    model = timm.create_model(MODEL_NAME, pretrained=True, num_classes=len(classes)).to(device)
    optimizer = optim.Adam(model.parameters(), lr=LR)
    criterion = nn.CrossEntropyLoss()

    best_acc = 0.0
    for epoch in range(1, EPOCHS + 1):
        model.train()
        running_loss = 0.0
        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            running_loss += loss.item() * images.size(0)

        train_loss = running_loss / len(train_loader.dataset)
        val_acc = evaluate(model, val_loader, device)
        print(f"Epoch {epoch}/{EPOCHS} -- train_loss={train_loss:.4f} val_acc={val_acc:.3f}")

        if val_acc >= best_acc:
            best_acc = val_acc
            torch.save({"model_state_dict": model.state_dict(), "classes": classes, "model_name": MODEL_NAME}, ARTIFACTS_DIR / "disease_cnn.pt")

    with open(ARTIFACTS_DIR / "disease_cnn_metrics.json", "w") as f:
        json.dump({
            "best_val_accuracy": best_acc,
            "classes": classes,
            "epochs": EPOCHS,
            "note": "trained on a small (80 train / 20 val per class) real PlantVillage tomato subset -- honest small-scale MVP result, not a full-dataset benchmark",
        }, f, indent=2)

    print(f"Best val accuracy: {best_acc:.3f}. Saved to {ARTIFACTS_DIR / 'disease_cnn.pt'}")


if __name__ == "__main__":
    main()
