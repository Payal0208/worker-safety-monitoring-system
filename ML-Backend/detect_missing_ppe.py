from ultralytics import YOLO
import sys
import os

MODEL_PATH = "runs/detect/train_yolov8_model/weights/best.pt"
CLASSES = ['mask','goggles','hardhat','machinery','safety_shoes','safety_vest']
CONFIDENCE_THRESHOLD = 0.3

model = YOLO(MODEL_PATH)

if len(sys.argv) < 2:
    print("Usage: python detect_missing_ppe.py <image_path>")
    sys.exit(1)

image_path = sys.argv[1]
if not os.path.exists(image_path):
    print("Image file not found:", image_path)
    sys.exit(1)

results = model.predict(source=image_path, conf=CONFIDENCE_THRESHOLD)

detected_classes = set()
for r in results:
    for box in r.boxes:
        cls_id = int(box.cls[0])
        detected_classes.add(cls_id)

missing_classes = [CLASSES[i] for i in range(len(CLASSES)) if i not in detected_classes]

print(f"Detected PPE items: {[CLASSES[i] for i in detected_classes]}")
print(f"Missing PPE items: {missing_classes}")
