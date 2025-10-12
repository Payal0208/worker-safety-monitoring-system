# from flask import Flask, request, jsonify, render_template
# from flask_cors import CORS
# import cv2
# import numpy as np
# import os
# from werkzeug.utils import secure_filename
# from ultralytics import YOLO
# from PIL import Image
# import base64
# import io
# import threading

# app = Flask(__name__)
# CORS(app)

# # Configuration
# UPLOAD_FOLDER = 'uploads'
# ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'webm'}
# app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
# app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024  # 500MB max file size

# # Ensure upload directory exists
# os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# # Load the trained model
# model = YOLO("models/best.pt")

# # Class names
# class_names = ['Hardhat', 'Mask', 'NO-Hardhat', 'NO-Mask', 'NO-Safety Vest',
#                'Person', 'Safety Cone', 'Safety Vest', 'machinery', 'vehicle']

# def allowed_file(filename):
#     return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# def process_video(video_path, frame_interval=10):
#     """Process video and return frames with detections and missing PPE"""
#     cap = cv2.VideoCapture(video_path)
#     frames_data = []
#     frame_count = 0
    
#     while True:
#         ret, frame = cap.read()
#         if not ret:
#             break
            
#         # Process every nth frame
#         if frame_count % frame_interval == 0:
#             # Convert frame to RGB
#             frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
#             # Run prediction
#             results = model(frame_rgb)[0]
            
#             # Get detected classes
#             detected_classes = set()
#             for box in results.boxes:
#                 cls_id = int(box.cls)
#                 detected_classes.add(class_names[cls_id])
            
#             # Find missing PPE (classes that start with "NO-" but their positive counterparts are not detected)
#             missing_ppe = []
#             for cls in class_names:
#                 if cls.startswith("NO-"):
#                     positive_cls = cls[3:]  # Remove "NO-" prefix
#                     if positive_cls in class_names and positive_cls not in detected_classes:
#                         missing_ppe.append(cls)
            
#             # Draw detections on frame
#             for box in results.boxes:
#                 cls_id = int(box.cls)
#                 label = class_names[cls_id]
#                 conf = float(box.conf)
#                 x1, y1, x2, y2 = map(int, box.xyxy[0])
                
#                 # Green for present PPE, Red for absent PPE, Blue for other objects
#                 if "NO-" in label:
#                     color = (255, 0, 0)  # Red for absent PPE
#                 elif label in ['Hardhat', 'Mask', 'Safety Vest']:
#                     color = (0, 255, 0)  # Green for present PPE
#                 else:
#                     color = (0, 0, 255)  # Blue for other objects
                
#                 cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
#                 cv2.putText(frame, f"{label} ({conf:.2f})", (x1, y1 - 10), 
#                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 1)
            
#             # Convert frame to base64 for web display
#             _, buffer = cv2.imencode('.jpg', frame)
#             frame_base64 = base64.b64encode(buffer).decode('utf-8')
            
#             frames_data.append({
#                 'frame': frame_base64,
#                 'missing_ppe': missing_ppe,
#                 'detected_classes': list(detected_classes)
#             })
        
#         frame_count += 1
    
#     cap.release()
#     return frames_data

# def process_webcam():
#     """Process webcam feed in real-time"""
#     cap = cv2.VideoCapture(0)
    
#     while True:
#         ret, frame = cap.read()
#         if not ret:
#             break
            
#         # Run prediction
#         results = model(frame)[0]
        
#         # Get detected classes
#         detected_classes = set()
#         for box in results.boxes:
#             cls_id = int(box.cls)
#             detected_classes.add(class_names[cls_id])
        
#         # Find missing PPE
#         missing_ppe = []
#         for cls in class_names:
#             if cls.startswith("NO-"):
#                 positive_cls = cls[3:]  # Remove "NO-" prefix
#                 if positive_cls in class_names and positive_cls not in detected_classes:
#                     missing_ppe.append(cls)
        
#         # Draw detections on frame
#         for box in results.boxes:
#             cls_id = int(box.cls)
#             label = class_names[cls_id]
#             conf = float(box.conf)
#             x1, y1, x2, y2 = map(int, box.xyxy[0])
            
#             # Green for present PPE, Red for absent PPE, Blue for other objects
#             if "NO-" in label:
#                 color = (255, 0, 0)  # Red for absent PPE
#             elif label in ['Hardhat', 'Mask', 'Safety Vest']:
#                 color = (0, 255, 0)  # Green for present PPE
#             else:
#                 color = (0, 0, 255)  # Blue for other objects
            
#             cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
#             cv2.putText(frame, f"{label} ({conf:.2f})", (x1, y1 - 10), 
#                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 1)
        
#         # Encode frame for streaming
#         ret, buffer = cv2.imencode('.jpg', frame)
#         frame = buffer.tobytes()
        
#         yield (b'--frame\r\n'
#                b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
    
#     cap.release()

# @app.route('/')
# def index():
#     return render_template('index.html')

# @app.route('/upload', methods=['POST'])
# def upload_video():
#     if 'video' not in request.files:
#         return jsonify({'error': 'No video file provided'}), 400
    
#     file = request.files['video']
#     if file.filename == '':
#         return jsonify({'error': 'No selected file'}), 400
    
#     if file and allowed_file(file.filename):
#         filename = secure_filename(file.filename)
#         filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
#         file.save(filepath)
        
#         # Process the video
#         frames_data = process_video(filepath)
        
#         # Clean up
#         os.remove(filepath)
        
#         return jsonify({'frames': frames_data})
    
#     return jsonify({'error': 'Invalid file type'}), 400

# @app.route('/webcam')
# def webcam_feed():
#     return Response(process_webcam(), mimetype='multipart/x-mixed-replace; boundary=frame')

# if __name__ == '__main__':
#     app.run(debug=True, host='0.0.0.0', port=5000)


# from flask import Flask, request, jsonify, render_template
# from flask_cors import CORS
# import cv2
# import numpy as np
# import os
# from werkzeug.utils import secure_filename
# from ultralytics import YOLO
# import base64
# import time

# app = Flask(__name__)
# CORS(app)

# # Configuration
# UPLOAD_FOLDER = 'uploads'
# ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'webm'}
# app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
# app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024  # 500MB max file size

# # Ensure upload directory exists
# os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# # Load the trained model
# model = YOLO("models/best.pt")

# # Class names
# class_names = ['Hardhat', 'Mask', 'NO-Hardhat', 'NO-Mask', 'NO-Safety Vest',
#                'Person', 'Safety Cone', 'Safety Vest', 'machinery', 'vehicle']

# def allowed_file(filename):
#     return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# def get_video_fps(video_path):
#     """Get the frames per second of the video"""
#     cap = cv2.VideoCapture(video_path)
#     fps = cap.get(cv2.CAP_PROP_FPS)
#     cap.release()
#     return fps

# def process_video(video_path, frame_interval_seconds=2):
#     """Process video and return frames with detections and missing PPE"""
#     cap = cv2.VideoCapture(video_path)
#     fps = cap.get(cv2.CAP_PROP_FPS)
#     frame_interval = int(fps * frame_interval_seconds)  # Convert seconds to frames
    
#     frames_data = []
#     frame_count = 0
#     all_missing_ppe = set()
    
#     while True:
#         ret, frame = cap.read()
#         if not ret:
#             break
            
#         # Process one frame every 2 seconds
#         if frame_count % frame_interval == 0:
#             # Convert frame to RGB
#             frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
#             # Run prediction
#             results = model(frame_rgb)[0]
            
#             # Get detected classes
#             detected_classes = set()
#             for box in results.boxes:
#                 cls_id = int(box.cls)
#                 detected_classes.add(class_names[cls_id])
            
#             # Find ALL missing PPE (anything that starts with "NO-" and its positive counterpart is not detected)
#             missing_ppe = []
#             for cls in class_names:
#                 if cls.startswith("NO-"):
#                     positive_cls = cls[3:]  # Remove "NO-" prefix
#                     if positive_cls in class_names and positive_cls not in detected_classes:
#                         missing_ppe.append(cls)
#                         all_missing_ppe.add(cls)
            
#             # Draw detections on frame
#             for box in results.boxes:
#                 cls_id = int(box.cls)
#                 label = class_names[cls_id]
#                 conf = float(box.conf)
#                 x1, y1, x2, y2 = map(int, box.xyxy[0])
                
#                 # Color coding
#                 if "NO-" in label:
#                     color = (255, 0, 0)  # Red for absent PPE
#                 elif label in ['Hardhat', 'Mask', 'Safety Vest']:
#                     color = (0, 255, 0)  # Green for present PPE
#                 else:
#                     color = (0, 165, 255)  # Orange for other objects
                
#                 cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
#                 cv2.putText(frame, f"{label} ({conf:.2f})", (x1, y1 - 10), 
#                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
            
#             # Add timestamp to frame
#             timestamp = frame_count / fps
#             cv2.putText(frame, f"Time: {timestamp:.1f}s", (10, 30), 
#                        cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
            
#             # Convert frame to base64 for web display
#             _, buffer = cv2.imencode('.jpg', frame)
#             frame_base64 = base64.b64encode(buffer).decode('utf-8')
            
#             frames_data.append({
#                 'frame': frame_base64,
#                 'missing_ppe': missing_ppe,
#                 'detected_classes': list(detected_classes),
#                 'timestamp': round(timestamp, 1)
#             })
        
#         frame_count += 1
    
#     cap.release()
#     return frames_data, list(all_missing_ppe)

# @app.route('/')
# def index():
#     return render_template('index.html')

# # Endpoint 1: Return frames with identified labels and absent parts
# @app.route('/api/analyze-frames', methods=['POST'])
# def analyze_frames():
#     if 'video' not in request.files:
#         return jsonify({'error': 'No video file provided'}), 400
    
#     file = request.files['video']
#     if file.filename == '':
#         return jsonify({'error': 'No selected file'}), 400
    
#     if file and allowed_file(file.filename):
#         filename = secure_filename(file.filename)
#         filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
#         file.save(filepath)
        
#         try:
#             # Process the video (1 frame every 2 seconds)
#             frames_data, all_missing_ppe = process_video(filepath, frame_interval_seconds=2)
            
#             # Clean up
#             os.remove(filepath)
            
#             return jsonify({
#                 'success': True,
#                 'total_frames_processed': len(frames_data),
#                 'frames': frames_data,
#                 'all_missing_ppe': all_missing_ppe
#             })
            
#         except Exception as e:
#             # Clean up on error
#             if os.path.exists(filepath):
#                 os.remove(filepath)
#             return jsonify({'error': f'Processing failed: {str(e)}'}), 500
    
#     return jsonify({'error': 'Invalid file type'}), 400

# # Endpoint 2: Return only absent parts from whole video (no images)
# @app.route('/api/analyze-absent', methods=['POST'])
# def analyze_absent_only():
#     if 'video' not in request.files:
#         return jsonify({'error': 'No video file provided'}), 400
    
#     file = request.files['video']
#     if file.filename == '':
#         return jsonify({'error': 'No selected file'}), 400
    
#     if file and allowed_file(file.filename):
#         filename = secure_filename(file.filename)
#         filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
#         file.save(filepath)
        
#         try:
#             # Process the video (1 frame every 2 seconds)
#             frames_data, all_missing_ppe = process_video(filepath, frame_interval_seconds=2)
            
#             # Count occurrences of each missing PPE
#             missing_counts = {}
#             for frame in frames_data:
#                 for item in frame['missing_ppe']:
#                     missing_counts[item] = missing_counts.get(item, 0) + 1
            
#             # Clean up
#             os.remove(filepath)
            
#             return jsonify({
#                 'success': True,
#                 'total_frames_processed': len(frames_data),
#                 'all_missing_ppe': all_missing_ppe,
#                 'missing_counts': missing_counts,
#                 'summary': f"Found {len(all_missing_ppe)} missing PPE types across {len(frames_data)} frames"
#             })
            
#         except Exception as e:
#             # Clean up on error
#             if os.path.exists(filepath):
#                 os.remove(filepath)
#             return jsonify({'error': f'Processing failed: {str(e)}'}), 500
    
#     return jsonify({'error': 'Invalid file type'}), 400

# if __name__ == '__main__':
#     app.run(debug=True, host='0.0.0.0', port=5000)




















from flask import Flask, render_template, jsonify
from flask_cors import CORS
from ultralytics import YOLO
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Import endpoints
from endpoints.analyze_frames import analyze_frames_route
from endpoints.analyze_absent import analyze_absent_route
from endpoints.analyze_images import analyze_images_route
from endpoints.send_ppe_alert import send_ppe_alert_route
from endpoints.send_accident_alert import send_accident_alert_route
from endpoints.analyze_accident_risk import analyze_accident_risk_route

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv', 'webm'}
ALLOWED_IMAGE_EXTENSIONS = {'jpg', 'jpeg', 'png', 'bmp', 'tiff'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['ALLOWED_EXTENSIONS'] = ALLOWED_EXTENSIONS
app.config['ALLOWED_IMAGE_EXTENSIONS'] = ALLOWED_IMAGE_EXTENSIONS
app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024  # 500MB max file size

# Ensure upload directory exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Load the trained model and class names
# Load model lazily to avoid startup crashes (model may be large or missing during development).
# Set path here and keep MODEL None until first use by the processing code.
app.config['MODEL'] = None
app.config['MODEL_PATH'] = os.getenv('MODEL_PATH', 'new-models/best.pt')
app.config['CLASS_NAMES'] = [
    'Person',           # ID 0
    'Head',             # ID 1
    'Face',             # ID 2
    'Glasses',          # ID 3
    'Face-mask-medical',# ID 4
    'Face-guard',       # ID 5
    'Ear',              # ID 6
    'Earmuffs',         # ID 7
    'Hands',            # ID 8
    'Gloves',           # ID 9
    'Foot',             # ID 10
    'Shoes',            # ID 11
    'Safety-vest',      # ID 12
    'Tools',            # ID 13
    'Helmet',           # ID 14
    'Medical-suit',     # ID 15
    'Safety-suit'       # ID 16
]

# Register routes
analyze_frames_route(app)
analyze_absent_route(app)
analyze_images_route(app)
send_ppe_alert_route(app)
send_accident_alert_route(app)
analyze_accident_risk_route(app)

# Import and register camera streaming routes
from endpoints.camera_stream import camera_stream_route
camera_stream_route(app)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/health')
def health_check():
    return jsonify({'status': 'healthy', 'model_loaded': True})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5001)


















