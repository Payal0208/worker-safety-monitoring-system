import os
import shutil
import xml.etree.ElementTree as ET
from sklearn.model_selection import train_test_split

# ====== CONFIG ======
VOC_IMAGES = "Dataset/VOC2028/JPEGImages"       # path to original images
VOC_ANNOTATIONS = "Dataset/VOC2028/Annotations" # path to XML files
OUTPUT_DIR = "dataset_yolov8"         # output folder for YOLOv8
CLASSES = ['mask','goggles','hardhat','machinery','safety_shoes','safety_vest']
VAL_SPLIT = 0.1
TEST_SPLIT = 0.1
# ===================

os.makedirs(OUTPUT_DIR, exist_ok=True)
for split in ["train", "val", "test"]:
    os.makedirs(os.path.join(OUTPUT_DIR, "images", split), exist_ok=True)
    os.makedirs(os.path.join(OUTPUT_DIR, "labels", split), exist_ok=True)

# Get all images
all_images = [f for f in os.listdir(VOC_IMAGES) if f.lower().endswith((".jpg",".jpeg",".png"))]

# Split dataset
train_val_imgs, test_imgs = train_test_split(all_images, test_size=TEST_SPLIT, random_state=42)
train_imgs, val_imgs = train_test_split(train_val_imgs, test_size=VAL_SPLIT/(1-TEST_SPLIT), random_state=42)

split_dict = {"train": train_imgs, "val": val_imgs, "test": test_imgs}

# Function to convert VOC bbox to YOLO
def voc_to_yolo(xmin, ymin, xmax, ymax, img_w, img_h):
    x_center = ((xmin + xmax) / 2) / img_w
    y_center = ((ymin + ymax) / 2) / img_h
    width = (xmax - xmin) / img_w
    height = (ymax - ymin) / img_h
    return x_center, y_center, width, height

# Process each split
from PIL import Image

for split, images in split_dict.items():
    for img_file in images:
        # Copy image
        shutil.copy(os.path.join(VOC_IMAGES, img_file),
                    os.path.join(OUTPUT_DIR, "images", split, img_file))

        # Parse XML
        xml_file = os.path.join(VOC_ANNOTATIONS, os.path.splitext(img_file)[0]+".xml")
        if not os.path.exists(xml_file):
            continue

        tree = ET.parse(xml_file)
        root = tree.getroot()

        w = int(root.find("size/width").text)
        h = int(root.find("size/height").text)

        yolo_lines = []
        for obj in root.findall("object"):
            cls_name = obj.find("name").text
            if cls_name not in CLASSES:
                continue
            cls_id = CLASSES.index(cls_name)
            bbox = obj.find("bndbox")
            xmin = float(bbox.find("xmin").text)
            ymin = float(bbox.find("ymin").text)
            xmax = float(bbox.find("xmax").text)
            ymax = float(bbox.find("ymax").text)
            x_c, y_c, bw, bh = voc_to_yolo(xmin, ymin, xmax, ymax, w, h)
            yolo_lines.append(f"{cls_id} {x_c} {y_c} {bw} {bh}")

        # Save YOLO txt
        with open(os.path.join(OUTPUT_DIR, "labels", split, os.path.splitext(img_file)[0]+".txt"), "w") as f:
            f.write("\n".join(yolo_lines))

# Create data.yaml
yaml_content = f"""
train: {os.path.join(OUTPUT_DIR, 'images/train')}
val: {os.path.join(OUTPUT_DIR, 'images/val')}
test: {os.path.join(OUTPUT_DIR, 'images/test')}

nc: {len(CLASSES)}
names: {CLASSES}
"""

with open(os.path.join(OUTPUT_DIR, "data.yaml"), "w") as f:
    f.write(yaml_content.strip())

print("YOLOv8 dataset created in", OUTPUT_DIR)
