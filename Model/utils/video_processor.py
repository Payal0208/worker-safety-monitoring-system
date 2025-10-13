import cv2
import numpy as np
import base64  # Add this import

def process_frame(frame, model, class_names):
    """Process a single frame and return processed frame with detections"""
    # Convert frame to RGB
    frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    
    # Run prediction
    results = model(frame_rgb)[0]
    
    # Get detected classes
    detected_class_ids = set()
    detected_classes = []
    
    # Draw bounding boxes and labels on frame
    annotated_frame = frame.copy()
    
    if results.boxes is not None:
        for box in results.boxes:
            cls = int(box.cls[0])
            conf = float(box.conf[0])
            
            if conf > 0.5:  # Confidence threshold
                detected_class_ids.add(cls)
                if class_names and cls < len(class_names):
                    detected_classes.append(class_names[cls])
                else:
                    detected_classes.append(str(cls))
                
                # Draw bounding box
                x1, y1, x2, y2 = box.xyxy[0].int().tolist()
                label = f"{class_names[cls] if class_names and cls < len(class_names) else cls}: {conf:.2f}"
                
                cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                cv2.putText(annotated_frame, label, (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
    
    # Determine missing PPE
    missing_ppe = []
    
    # Basic PPE checking logic (can be enhanced)
    person_detected = 0 in detected_class_ids  # Person class
    
    if person_detected:
        # Check for helmet/hard hat
        if 14 not in detected_class_ids:  # Helmet class ID
            missing_ppe.append("Helmet")
        
        # Check for safety vest
        if 12 not in detected_class_ids:  # Safety-vest class ID
            missing_ppe.append("Safety-vest")
        
        # Check for gloves
        if 9 not in detected_class_ids:  # Gloves class ID
            missing_ppe.append("Gloves")
        
        # Check for safety shoes
        if 11 not in detected_class_ids:  # Shoes class ID
            missing_ppe.append("Safety-shoes")
    
    return annotated_frame, detected_classes, missing_ppe

def process_video(video_path, frame_interval_seconds=2, model=None, class_names=None):
    """Process video and return frames with detections and missing PPE"""
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    frame_interval = max(1, int(fps * frame_interval_seconds))  # Convert seconds to frames
    
    frames_data = []
    frame_count = 0
    all_missing_ppe = set()
    all_detected = set()
    
    while True:
        ret, frame = cap.read()
        if not ret:
            break
            
        # Process one frame every interval
        if frame_count % frame_interval == 0:
            # Convert frame to RGB
            frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            
            # Run prediction with error handling
            try:
                results = model(frame_rgb)[0]
            except Exception as e:
                print(f"Error during prediction: {str(e)}")
                # Return empty results to continue processing
                results = type('EmptyResults', (), {'boxes': []})
                results.boxes = type('EmptyBoxes', (), {'cls': [], 'conf': []})
                results.boxes.cls = []
                results.boxes.conf = []
            
            # Get detected classes - store both IDs and names
            detected_class_ids = set()
            detected_classes = set()
            
            # Check if there are any detections
            if results.boxes is not None and len(results.boxes) > 0:
                for box in results.boxes:
                    cls_id = int(box.cls[0])  # Get the class ID from tensor
                    conf = float(box.conf[0])  # Get confidence from tensor
                    
                    # Only include detections with confidence > 0.3
                    if conf > 0.3:
                        detected_class_ids.add(cls_id)
                        if cls_id < len(class_names):
                            detected_classes.add(class_names[cls_id])
                        else:
                            detected_classes.add(f"Class_{cls_id}")
            
            # Find missing PPE - check for essential safety equipment (COMMENTED OUT)
            missing_ppe = []
            # essential_ppe = ['Helmet', 'Safety-vest', 'Gloves', 'Shoes']
            
            # # Only check for missing PPE if we detect a person
            # if 'Person' in detected_classes:
            #     for ppe_item in essential_ppe:
            #         if ppe_item not in detected_classes:
            #             missing_ppe.append(f"NO-{ppe_item}")
            #             all_missing_ppe.add(f"NO-{ppe_item}")
            
            all_detected.update(detected_classes)
            
            # Debug logging
            if detected_classes:
                print(f"DEBUG: Frame {frame_count} - detected_classes: {list(detected_classes)}")
                print(f"DEBUG: Frame {frame_count} - detected_class_ids: {list(detected_class_ids)}")
            
            # Draw detections on frame - show class IDs only
            if results.boxes is not None and len(results.boxes) > 0:
                for box in results.boxes:
                    cls_id = int(box.cls[0])  # Get the class ID from tensor
                    conf = float(box.conf[0])  # Get confidence from tensor
                    
                    # Only draw detections with confidence > 0.3
                    if conf > 0.3:
                        x1, y1, x2, y2 = map(int, box.xyxy[0])
                        
                        # Color coding based on class ID
                        if cls_id in [14, 12, 9, 11, 4, 5, 7]:  # PPE items (Helmet, Safety-vest, Gloves, Shoes, Face-mask, Face-guard, Earmuffs)
                            color = (0, 255, 0)  # Green for PPE
                        elif cls_id == 0:  # Person
                            color = (255, 255, 0)  # Yellow for person
                        elif cls_id == 13:  # Tools
                            color = (255, 165, 0)  # Orange for tools/equipment
                        else:
                            color = (0, 165, 255)  # Blue for other objects
                        
                        cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
                        
                        # Show class name instead of ID
                        class_name = class_names[cls_id] if cls_id < len(class_names) else f"Class_{cls_id}"
                        cv2.putText(frame, f"{class_name} ({conf:.2f})", (x1, y1 - 10), 
                                   cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
            
            # Add timestamp to frame
            timestamp = frame_count / fps
            cv2.putText(frame, f"Time: {timestamp:.1f}s", (10, 30), 
                       cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
            
            # Convert frame to base64 for web display
            _, buffer = cv2.imencode('.jpg', frame)
            frame_base64 = base64.b64encode(buffer).decode('utf-8')
            
            frames_data.append({
                'frame': frame_base64,
                'missing_ppe': missing_ppe,
                'detected_classes': list(detected_classes),  # Class names for description
                'detected_items': list(detected_class_ids),  # Class IDs for frontend processing
                'timestamp': round(timestamp, 1),
                'frame_number': frame_count
            })
        
        frame_count += 1
    
    cap.release()
    return frames_data, list(all_missing_ppe), list(all_detected)