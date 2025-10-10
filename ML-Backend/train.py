import os
import random
import shutil
import time
from pathlib import Path
import torch
import yaml
from ultralytics import YOLO
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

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
    print("\nTraining complete. Check runs/detect/ppe_training_gpu/weights/ for results.")
    return model

def evaluate_model(model, yaml_file):
    print("\n=== Starting Evaluation on Validation Set ===")
    results = model.val(data=str(yaml_file), device=0)
    
    metrics = {
        "mAP50": results.box.map50,
        "mAP50_95": results.box.map,
        "Precision": results.box.p,
        "Recall": results.box.r,
        "F1": results.box.f1
    }

    conf_mat = results.confusion_matrix.matrix.tolist()


    test_images = list((DATASET_DIR / "test" / "images").glob("*.jpg"))
    if not test_images:
        print("No test images found for FPS test.")
        fps, inf_time = 0, 0
    else:
        start = time.time()
        n = len(test_images)
        for img in test_images[:20]:
            _ = model.predict(source=str(img), imgsz=IMG_SIZE, device=0, verbose=False)
        end = time.time()
        inf_time = (end - start) / min(20, n)
        fps = 1 / inf_time if inf_time > 0 else 0

    print("\nEvaluation complete. Generating PDF report...")
    save_pdf(metrics, conf_mat, fps, inf_time)

def save_pdf(metrics, conf_mat, fps, inf_time):
    pdf_path = Path("training_report.pdf")
    c = canvas.Canvas(str(pdf_path), pagesize=A4)
    width, height = A4

    y = height - 80
    c.setFont("Helvetica-Bold", 14)
    c.drawString(100, y, "PPE Detection Model - Training & Evaluation Report")
    y -= 40

    c.setFont("Helvetica", 12)
    desc = (
        "Workers wearing all safety equipment and the surrounding environment should be detected properly "
        "to give proper violation alerts and accident risks. Hence, accuracy and precision in every testcase are essential."
    )
    for line in desc.split(". "):
        c.drawString(60, y, line.strip())
        y -= 20

    y -= 20
    c.setFont("Helvetica-Bold", 12)
    c.drawString(60, y, "Evaluation Metrics:")
    y -= 25
    c.setFont("Helvetica", 11)
    for k, v in metrics.items():
        c.drawString(80, y, f"{k}: {v:.4f}")
        y -= 18

    c.drawString(80, y, f"Average Inference Time: {inf_time*1000:.2f} ms/image")
    y -= 18
    c.drawString(80, y, f"FPS: {fps:.2f}")
    y -= 25

    c.setFont("Helvetica-Bold", 12)
    c.drawString(60, y, "Confusion Matrix:")
    y -= 20
    c.setFont("Helvetica", 9)
    for row in conf_mat[:10]:
        c.drawString(80, y, str(row))
        y -= 12

    c.showPage()
    c.save()
    print(f"PDF report saved at: {pdf_path.absolute()}")

if __name__ == "__main__":
    print("=== Starting Dataset Preparation and YOLOv8 GPU Training ===")
    split_dataset()
    yaml_file = create_yaml()
    model = train_model(yaml_file)
    evaluate_model(model, yaml_file)
