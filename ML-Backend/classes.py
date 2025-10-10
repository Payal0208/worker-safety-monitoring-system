import os

# Path to labels folder (change to your dataset folder)
train_labels_path = r"P:\safety-monitoring main\ML-Backend\Dataset\train\labels"
valid_labels_path = r"P:\safety-monitoring main\ML-Backend\Dataset\valid\labels"
test_labels_path = r"P:\safety-monitoring main\ML-Backend\Dataset\test\labels"

all_labels = set()

def get_labels(folder):
    for file in os.listdir(folder):
        if file.endswith(".txt"):
            with open(os.path.join(folder, file), "r") as f:
                for line in f:
                    parts = line.strip().split()
                    if parts:
                        cls = int(parts[0])
                        all_labels.add(cls)

get_labels(train_labels_path)
get_labels(valid_labels_path)

print("All classes found in dataset:", sorted(all_labels))
