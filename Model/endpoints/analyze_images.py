from flask import request, jsonify
import cv2
import numpy as np
import base64
import os
from werkzeug.utils import secure_filename
from utils.class_mapper import convert_ids_to_names
from ultralytics import YOLO
import threading
from flask import current_app

def analyze_images_route(app):
    @app.route('/api/analyze-images', methods=['POST'])
    def analyze_images():
        if 'images' not in request.files:
            return jsonify({'error': 'No images provided'}), 400
        
        files = request.files.getlist('images')
        if not files or files[0].filename == '':
            return jsonify({'error': 'No selected files'}), 400
        
        results = []
        all_missing_ppe = set()
        all_detected = set()
        
        for file in files:
            if file and allowed_image_file(file.filename, app.config['ALLOWED_IMAGE_EXTENSIONS']):
                try:
                    # Read image
                    file_bytes = np.frombuffer(file.read(), np.uint8)
                    frame = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
                    
                    if frame is None:
                        continue
                    
                    # Process image
                    result = process_single_image(
                        frame, 
                        app.config['MODEL'], 
                        app.config['CLASS_NAMES']
                    )
                    
                    results.append(result)
                    
                    # Update overall sets
                    all_missing_ppe.update(result['missing_ppe'])
                    all_detected.update(result['detected_classes'])
                    
                except Exception as e:
                    return jsonify({'error': f'Error processing image {file.filename}: {str(e)}'}), 500
        
        if not results:
            return jsonify({'error': 'No valid images processed'}), 400
        
        # Convert detected items to class names for frontend display
        class_names_list = app.config.get('CLASS_NAMES', [])
        all_detected_display = convert_ids_to_names(list(all_detected), class_names_list)
        
        return jsonify({
            'success': True,
            'total_images_processed': len(results),
            'images': results,
            'all_missing_ppe': list(all_missing_ppe),
            'all_detected_items': all_detected_display,  # Use class names for display
            'summary': {
                'total_images': len(results),
                'missing_ppe_count': len(all_missing_ppe),
                'detected_items_count': len(all_detected_display)
            }
        })

def process_single_image(frame, model, class_names):
    """Process a single image and return detection results.

    If `model` is None, attempt to lazily load the model from current_app.config['MODEL_PATH'].
    Returns a dict with frame (base64), missing_ppe, detected_classes and image_name.
    """
    # Ensure model is available (lazy load)
    if model is None:
        try:
            model_path = current_app.config.get('MODEL_PATH')
            if not model_path or not os.path.exists(model_path):
                raise FileNotFoundError(f"Model file not found: {model_path}")
            # Load model and store on app config to reuse
            loaded_model = YOLO(model_path)
            current_app.config['MODEL'] = loaded_model
            model = loaded_model
        except Exception as e:
            raise RuntimeError(f"Failed to load model for image processing: {e}")

    # Convert frame to RGB
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

    # Run prediction
    results = model(frame_rgb)[0]
    
    # Get detected classes
    detected_classes = set()
    for box in results.boxes:
        cls_id = int(box.cls)
        detected_classes.add(class_names[cls_id])
    
    # Find missing PPE
    missing_ppe = []
    for cls in class_names:
        if cls.startswith("NO-"):
            positive_cls = cls[3:]  # Remove "NO-" prefix
            if positive_cls in class_names and positive_cls not in detected_classes:
                missing_ppe.append(cls)
    
    # Draw detections on frame
    processed_frame = frame.copy()
    for box in results.boxes:
        cls_id = int(box.cls)
        label = class_names[cls_id]
        conf = float(box.conf)
        x1, y1, x2, y2 = map(int, box.xyxy[0])
        
        # Color coding
        if "NO-" in label:
            color = (255, 0, 0)  # Red for absent PPE
        elif label in ['Hardhat', 'Mask', 'Safety Vest']:
            color = (0, 255, 0)  # Green for present PPE
        else:
            color = (0, 165, 255)  # Orange for other objects
        
        cv2.rectangle(processed_frame, (x1, y1), (x2, y2), color, 2)
        cv2.putText(processed_frame, f"{label} ({conf:.2f})", (x1, y1 - 10), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
    
    # Convert frame to base64
    _, buffer = cv2.imencode('.jpg', processed_frame)
    frame_base64 = base64.b64encode(buffer).decode('utf-8')
    
    return {
        'frame': frame_base64,
        'missing_ppe': missing_ppe,
        'detected_classes': list(detected_classes),
        'image_name': 'processed_image.jpg'
    }

def allowed_image_file(filename, allowed_extensions):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions