import cv2
import os

images_path = r"P:\safety-monitoring main\ML-Backend\Dataset\valid\images"
labels_path = r"P:\safety-monitoring main\ML-Backend\Dataset\valid\labels"

for img_file in os.listdir(images_path):
    if img_file.endswith(".jpg"):
        img_path = os.path.join(images_path, img_file)
        label_file = os.path.join(labels_path, img_file.replace(".jpg", ".txt"))
        
        img = cv2.imread(img_path)
        h, w, _ = img.shape
        
        if os.path.exists(label_file):
            with open(label_file) as f:
                for line in f:
                    cls, x, y, bw, bh = map(float, line.strip().split())
                    # Convert YOLO format to pixel coordinates
                    cx, cy, bw, bh = x*w, y*h, bw*w, bh*h
                    x1, y1 = int(cx - bw/2), int(cy - bh/2)
                    x2, y2 = int(cx + bw/2), int(cy + bh/2)
                    cv2.rectangle(img, (x1, y1), (x2, y2), (0,255,0), 2)
                    cv2.putText(img, str(int(cls)), (x1, y1-5),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0,0,255), 1)
        cv2.imshow("Image", img)
        cv2.waitKey(0)
