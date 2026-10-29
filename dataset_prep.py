"""
AgriGuard AI - Dataset Preparation & Manifest Generator
=======================================================
Prepares the standardized PlantVillage / Agricultural Dataset directory hierarchy:
  dataset/
    ├── train/  (70%)
    ├── val/    (15%)
    └── test/   (15%)

Generates sample agricultural leaf image patterns across all 24 classes so that
the training and evaluation scripts can execute immediately without downloading 50GB.
Also provides instructions for downloading the full Kaggle PlantVillage dataset.
"""

import os
import json
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_DIR = os.path.join(BASE_DIR, "dataset")

# Import standard classes
from model_engine import CROP_DISEASE_CLASSES

# Synthetic visual characteristics by crop & disease
PALETTES = {
    "Rice": (34, 139, 34),
    "Wheat": (180, 160, 40),
    "Tomato": (46, 139, 87),
    "Potato": (60, 120, 50),
    "Maize": (85, 160, 50),
    "Cotton": (50, 140, 70),
    "Apple": (30, 110, 40),
    "Mango": (20, 100, 30),
    "Chili": (40, 130, 40)
}

DISEASE_EFFECTS = {
    "healthy": {"spots": 0, "color_shift": (0, 0, 0)},
    "blast": {"spots": 8, "spot_color": (139, 69, 19), "halo": (200, 180, 50)},
    "blight": {"spots": 12, "spot_color": (80, 40, 20), "halo": (180, 160, 60)},
    "rust": {"spots": 18, "spot_color": (220, 160, 20), "halo": (240, 200, 50)},
    "mildew": {"spots": 10, "spot_color": (220, 220, 220), "halo": (200, 200, 200)},
    "curl": {"spots": 5, "spot_color": (160, 160, 30), "halo": (120, 120, 40)},
    "scab": {"spots": 14, "spot_color": (50, 40, 30), "halo": (90, 80, 60)},
    "anthracnose": {"spots": 15, "spot_color": (40, 30, 20), "halo": (160, 100, 80)},
    "pest": {"spots": 6, "spot_color": (30, 30, 30), "halo": (140, 130, 80)},
    "default": {"spots": 7, "spot_color": (120, 70, 30), "halo": (180, 150, 60)}
}


def generate_synthetic_leaf(crop_name, disease_name, is_healthy=False, size=(224, 224)):
    """Generates a realistic synthetic leaf image for training pipeline testing."""
    img = Image.new("RGB", size, (240, 240, 235))
    draw = ImageDraw.Draw(img)

    base_color = PALETTES.get(crop_name, (46, 139, 87))

    # Draw leaf contour (elliptical or pointed)
    cx, cy = size[0] // 2, size[1] // 2
    w_radius = int(size[0] * 0.38)
    h_radius = int(size[1] * 0.44)

    # Leaf blade background
    draw.ellipse([cx - w_radius, cy - h_radius, cx + w_radius, cy + h_radius], fill=base_color)

    # Main leaf vein
    vein_color = (max(0, base_color[0] - 20), min(255, base_color[1] + 25), max(0, base_color[2] - 20))
    draw.line([(cx, cy - h_radius + 10), (cx, cy + h_radius - 10)], fill=vein_color, width=4)

    # Lateral veins
    for dy in range(-h_radius + 30, h_radius - 30, 30):
        draw.line([(cx, cy + dy), (cx - w_radius + 20, cy + dy - 15)], fill=vein_color, width=2)
        draw.line([(cx, cy + dy), (cx + w_radius - 20, cy + dy - 15)], fill=vein_color, width=2)

    # Disease lesion patterns
    effect_key = "default"
    d_lower = disease_name.lower()
    if is_healthy or "healthy" in d_lower:
        effect_key = "healthy"
    elif "blast" in d_lower:
        effect_key = "blast"
    elif "blight" in d_lower:
        effect_key = "blight"
    elif "rust" in d_lower:
        effect_key = "rust"
    elif "mildew" in d_lower:
        effect_key = "mildew"
    elif "curl" in d_lower:
        effect_key = "curl"
    elif "scab" in d_lower:
        effect_key = "scab"
    elif "anthracnose" in d_lower:
        effect_key = "anthracnose"
    elif "borer" in d_lower or "aphid" in d_lower or "worm" in d_lower:
        effect_key = "pest"

    effect = DISEASE_EFFECTS[effect_key]

    for _ in range(effect["spots"]):
        rx = cx + random.randint(-w_radius + 25, w_radius - 25)
        ry = cy + random.randint(-h_radius + 25, h_radius - 25)
        r_spot = random.randint(4, 16)

        # Halo
        if "halo" in effect:
            draw.ellipse([rx - r_spot - 3, ry - r_spot - 3, rx + r_spot + 3, ry + r_spot + 3], fill=effect["halo"])
        # Spot
        draw.ellipse([rx - r_spot, ry - r_spot, rx + r_spot, ry + r_spot], fill=effect.get("spot_color", (100, 50, 20)))

    # Apply soft blur for natural texture
    img = img.filter(ImageFilter.GaussianBlur(radius=0.7))
    return img


def setup_dataset(num_samples_per_class=10):
    """
    Builds the dataset directory structure and populates sample images.
    Splits into 70% train, 15% validation, 15% test.
    """
    splits = ["train", "val", "test"]
    split_counts = {
        "train": max(5, int(num_samples_per_class * 0.7)),
        "val": max(2, int(num_samples_per_class * 0.15)),
        "test": max(2, int(num_samples_per_class * 0.15))
    }

    total_images = 0
    manifest = {"classes": [], "splits": {s: {} for s in splits}}

    for cls in CROP_DISEASE_CLASSES:
        class_dir_name = f"{cls['crop']}__{cls['id']}"
        manifest["classes"].append({
            "class_id": cls["id"],
            "dir_name": class_dir_name,
            "crop": cls["crop"],
            "disease": cls["disease"],
            "type": cls["type"]
        })

        is_healthy = cls["type"] == "healthy"

        for split_name, count in split_counts.items():
            target_dir = os.path.join(DATASET_DIR, split_name, class_dir_name)
            os.makedirs(target_dir, exist_ok=True)

            for i in range(count):
                img = generate_synthetic_leaf(cls["crop"], cls["disease"], is_healthy=is_healthy)
                filename = f"{cls['id']}_{split_name}_{i+1:03d}.jpg"
                img.save(os.path.join(target_dir, filename), "JPEG", quality=90)
                total_images += 1

            manifest["splits"][split_name][class_dir_name] = count

    manifest_path = os.path.join(DATASET_DIR, "dataset_manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print("=" * 60)
    print(" [AgriGuard Dataset Preparation Completed]")
    print(f" Total classes created: {len(CROP_DISEASE_CLASSES)}")
    print(f" Total sample images generated: {total_images}")
    print(f" Directory location: {DATASET_DIR}")
    print(f" Manifest saved to: {manifest_path}")
    print("=" * 60)
    return DATASET_DIR


if __name__ == "__main__":
    setup_dataset(num_samples_per_class=12)
