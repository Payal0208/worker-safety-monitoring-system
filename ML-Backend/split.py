import os
import shutil
import random
from pathlib import Path

# Paths
dataset_dir = Path(r"P:\safety-monitoring main\ML-Backend\Dataset\8099")
output_dir = Path(r"P:\safety-monitoring main\ML-Backend\Dataset\processed")

# Create train/val/test directories
for split in ["train", "val", "test"]:
    (output_dir/split/"images").mkdir(parents=True, exist_ok=True)
    (output_dir/split/"labels").mkdir(parents=True, exist_ok=True)

# Get all images
all_images = list((dataset_dir/"images").glob("*.jpg"))
random.shuffle(all_images)

n_total = len(all_images)
n_train = int(n_total * 0.8)
n_val = int(n_total * 0.1)
n_test = n_total - n_train - n_val

train_images = all_images[:n_train]
val_images = all_images[n_train:n_train+n_val]
test_images = all_images[n_train+n_val:]

# Function to copy images and labels
def copy_split(images_list, split_name):
    for img_path in images_list:
        label_path = dataset_dir/"labels"/f"{img_path.stem}.txt"
        if label_path.exists():
            shutil.copy(img_path, output_dir/split_name/"images")
            shutil.copy(label_path, output_dir/split_name/"labels")
        else:
            print(f"Label missing for {img_path.name}, skipping.")

# Copy files
copy_split(train_images, "train")
copy_split(val_images, "val")
copy_split(test_images, "test")

print("Dataset split completed: 80% train, 10% val, 10% test")
