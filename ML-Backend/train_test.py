import os
import random
import shutil
from pathlib import Path
import torch
import yaml
from ultralytics import YOLO

SOURCE_DIR = Path(r"P:\safety-monitoring main\ML-Backend\Dataset\8099")
DATASET_DIR = Path(r"P:\safety-monitoring main\ML-Backend\Dataset\processed")
MODEL_TYPE = "yolov8n.pt"
EPOCHS = 50
IMG_SIZE = 640
BATCH_SIZE = 16
LEARNING_RATE = 0.001

CLASSES = [
    "Person", "Head", "Face", "Glasses", "Face-mask-medical", "Face-guard",
    "Ear", "Earmuffs", "Hands", "Gloves", "Foot", "Shoes",
    "Safety-vest", "Tools", "Helmet", "Medical-suit", "Safety-suit"
]

if not torch.cuda.is_available():
    raise SystemError("CUDA GPU not detected! Please enable GPU in your system or drivers.")
else:
    gpu_name = torch.cuda.get_device_name(0)
    print(f"Using GPU: {gpu_name}")

def split_dataset():
    image_dir = SOURCE_DIR / "images"
    label_dir = SOURCE_DIR / "labels"

    all_images = []
    for ext in ("*.jpg", "*.jpeg", "*.png"):
        all_images.extend(image_dir.glob(ext))

    if not all_images:
        raise FileNotFoundError("No images found in Dataset/8099/images")

    random.shuffle(all_images)
    total = len(all_images)
    train_count = int(0.8 * total)
    val_count = int(0.1 * total)

    splits = {
        "train": all_images[:train_count],
        "val": all_images[train_count:train_count + val_count],
        "test": all_images[train_count + val_count:]
    }

    for split_name, images in splits.items():
        img_out = DATASET_DIR / split_name / "images"
        lbl_out = DATASET_DIR / split_name / "labels"
        img_out.mkdir(parents=True, exist_ok=True)
        lbl_out.mkdir(parents=True, exist_ok=True)

        for img_path in images:
            label_path = label_dir / (img_path.stem + ".txt")
            shutil.copy(img_path, img_out / img_path.name)
            if label_path.exists():
                shutil.copy(label_path, lbl_out / label_path.name)

    print(f"Dataset split complete: train={train_count}, val={val_count}, test={total - train_count - val_count}")

def create_yaml():
    yaml_path = DATASET_DIR / "data.yaml"
    data = {
        "path": str(DATASET_DIR),
        "train": "train/images",
        "val": "val/images",
        "test": "test/images",
        "nc": len(CLASSES),
        "names": CLASSES
    }
    with open(yaml_path, "w") as f:
        yaml.dump(data, f)
    print(f"Created data.yaml at {yaml_path}")
    return yaml_path
def train_model(yaml_file):
    model = YOLO(MODEL_TYPE)
    model.train(
        data=str(yaml_file),
        epochs=EPOCHS,
        imgsz=IMG_SIZE,
        batch=BATCH_SIZE,
        lr0=LEARNING_RATE,
        device=0,
        project="runs/detect",
        name="ppe_training_gpu",
        exist_ok=True
    )
    print("\n✅ Training complete. Check runs/detect/ppe_training_gpu/weights/ for results.")

if __name__ == "__main__":
    print("=== Starting Dataset Preparation and YOLOv8 GPU Training ===")
    split_dataset()
    yaml_file = create_yaml()
    train_model(yaml_file)
