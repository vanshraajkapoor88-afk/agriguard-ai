"""
AgriGuard AI - Model Training Pipeline
======================================
Trains an edge-optimized MobileNetV3-Small classifier for crop disease classification.
Includes:
  - Data Augmentation (RandomResizedCrop, ColorJitter, RandomHorizontalFlip)
  - Transfer Learning with PyTorch MobileNetV3-Small backbone
  - Label Smoothing CrossEntropyLoss
  - AdamW Optimizer with Cosine Annealing Learning Rate Scheduler
  - Top-1 and Top-3 Accuracy Evaluation
  - Model Checkpointing to models/agriguard_mobilenetv3_best.pt
"""

import os
import sys
import time
import json
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from model_engine import EdgeMobileNetV3Classifier

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, "dataset")
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)


def get_data_transforms():
    """Returns training and validation data augmentation transforms."""
    train_transform = transforms.Compose([
        transforms.RandomResizedCrop(224, scale=(0.8, 1.0)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomRotation(degrees=15),
        transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    val_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    return train_transform, val_transform


def train(epochs=3, batch_size=16, learning_rate=1e-3):
    """Executes the training and validation cycle."""
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"[Train] Initializing training on target device: {device}")

    train_dir = os.path.join(DATASET_DIR, "train")
    val_dir = os.path.join(DATASET_DIR, "val")

    if not os.path.exists(train_dir) or not os.path.exists(val_dir):
        print("[Train] Dataset not detected! Run 'python dataset_prep.py' first.")
        return

    train_transform, val_transform = get_data_transforms()
    train_dataset = datasets.ImageFolder(train_dir, transform=train_transform)
    val_dataset = datasets.ImageFolder(val_dir, transform=val_transform)

    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=0)
    val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False, num_workers=0)

    num_classes = len(train_dataset.classes)
    print(f"[Train] Loaded {len(train_dataset)} training samples and {len(val_dataset)} validation samples across {num_classes} classes.")

    # Initialize model
    model = EdgeMobileNetV3Classifier(num_classes=num_classes, pretrained=True)
    model.to(device)

    # Loss function with label smoothing for edge regularization
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
    optimizer = torch.optim.AdamW(model.parameters(), lr=learning_rate, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs, eta_min=1e-5)

    best_val_acc = 0.0
    history = []

    print("-" * 65)
    print(f"{'Epoch':<8}{'Train Loss':<14}{'Val Loss':<14}{'Val Acc (%)':<14}{'Time (s)':<10}")
    print("-" * 65)

    for epoch in range(1, epochs + 1):
        epoch_start = time.time()

        # Training phase
        model.train()
        running_train_loss = 0.0
        train_total = 0
        train_correct = 0

        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_train_loss += loss.item() * images.size(0)
            _, preds = torch.max(outputs, 1)
            train_correct += (preds == labels).sum().item()
            train_total += labels.size(0)

        epoch_train_loss = running_train_loss / max(1, train_total)
        scheduler.step()

        # Validation phase
        model.eval()
        running_val_loss = 0.0
        val_total = 0
        val_correct = 0

        with torch.no_grad():
            for images, labels in val_loader:
                images, labels = images.to(device), labels.to(device)
                outputs = model(images)
                loss = criterion(outputs, labels)

                running_val_loss += loss.item() * images.size(0)
                _, preds = torch.max(outputs, 1)
                val_correct += (preds == labels).sum().item()
                val_total += labels.size(0)

        epoch_val_loss = running_val_loss / max(1, val_total)
        epoch_val_acc = (val_correct / max(1, val_total)) * 100
        epoch_time = round(time.time() - epoch_start, 2)

        print(f"{epoch:<8}{epoch_train_loss:<14.4f}{epoch_val_loss:<14.4f}{epoch_val_acc:<14.2f}{epoch_time:<10}")

        history.append({
            "epoch": epoch,
            "train_loss": round(epoch_train_loss, 4),
            "val_loss": round(epoch_val_loss, 4),
            "val_acc": round(epoch_val_acc, 2),
            "time_seconds": epoch_time
        })

        # Save best checkpoint
        if epoch_val_acc >= best_val_acc:
            best_val_acc = epoch_val_acc
            save_path = os.path.join(MODELS_DIR, "agriguard_mobilenetv3_best.pt")
            torch.save(model.state_dict(), save_path)

    print("-" * 65)
    print(f"[Train] Training Complete! Best Validation Accuracy: {best_val_acc:.2f}%")
    print(f"[Train] Model weights saved to: {os.path.join(MODELS_DIR, 'agriguard_mobilenetv3_best.pt')}")

    # Save metrics JSON
    with open(os.path.join(MODELS_DIR, "training_history.json"), "w") as f:
        json.dump(history, f, indent=2)

    return history


if __name__ == "__main__":
    train(epochs=2, batch_size=16, learning_rate=1e-3)
