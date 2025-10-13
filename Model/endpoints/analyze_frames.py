# from flask import request, jsonify
# import os
# from werkzeug.utils import secure_filename
# from utils.video_processor import process_video
# import time

# def analyze_frames_route(app):
#     @app.route('/api/analyze-frames', methods=['POST'])
#     def analyze_frames():
#         if 'video' not in request.files:
#             return jsonify({'error': 'No video file provided'}), 400
        
#         file = request.files['video']
#         if file.filename == '':
#             return jsonify({'error': 'No selected file'}), 400
        
#         if file and allowed_file(file.filename, app.config['ALLOWED_EXTENSIONS']):
#             filename = secure_filename(file.filename)
#             filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
#             file.save(filepath)
            
#             try:
#                 # Process the video (1 frame every 2 seconds)
#                 frames_data, all_missing_ppe, all_detected = process_video(
#                     filepath, 
#                     frame_interval_seconds=2,
#                     model=app.config['MODEL'],
#                     class_names=app.config['CLASS_NAMES']
#                 )
                
#                 # Clean up - ensure file is not in use
#                 attempt_cleanup(filepath)
                
#                 return jsonify({
#                     'success': True,
#                     'total_frames_processed': len(frames_data),
#                     'frames': frames_data,
#                     'all_missing_ppe': all_missing_ppe,
#                     'all_detected_items': all_detected,
#                     'summary': {
#                         'total_frames': len(frames_data),
#                         'missing_ppe_count': len(all_missing_ppe),
#                         'detected_items_count': len(all_detected)
#                     }
#                 })
                
#             except Exception as e:
#                 # Clean up on error
#                 attempt_cleanup(filepath)
#                 return jsonify({'error': f'Processing failed: {str(e)}'}), 500
        
#         return jsonify({'error': 'Invalid file type'}), 400

# def allowed_file(filename, allowed_extensions):
#     return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions

# def attempt_cleanup(filepath, max_attempts=5):
#     """Attempt to delete a file with retries to handle file locking issues"""
#     for attempt in range(max_attempts):
#         try:
#             if os.path.exists(filepath):
#                 os.remove(filepath)
#                 return True
#         except (PermissionError, OSError):
#             time.sleep(0.1)  # Wait a bit before retrying
#     return False






from flask import request, jsonify
import os
import traceback
from werkzeug.utils import secure_filename
from utils.video_processor import process_video
from utils.class_mapper import convert_ids_to_names
from ultralytics import YOLO
import time

def analyze_frames_route(app):
    @app.route('/api/analyze-frames', methods=['POST'])
    def analyze_frames():
        # Check if video file is in the request
        if 'video' not in request.files:
            return jsonify({'error': 'No video file provided'}), 400

        file = request.files['video']
        if file.filename == '':
            return jsonify({'error': 'No selected file'}), 400

        if file and allowed_file(file.filename, app.config['ALLOWED_EXTENSIONS']):
            filename = secure_filename(file.filename)
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)

            try:
                # Initialize or get model
                model = app.config.get('MODEL')
                if model is None:
                    try:
                        # Get absolute path to model file
                        model_path = app.config.get('MODEL_PATH', 'new-models/best.pt')
                        abs_model_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), model_path)
                        
                        if not os.path.exists(abs_model_path):
                            return jsonify({'error': f'Model file not found at {abs_model_path}'}), 503
                            
                        model = YOLO(abs_model_path)
                        app.config['MODEL'] = model
                        print(f"Successfully loaded model from {abs_model_path}")
                    except Exception as e:
                        error_details = traceback.format_exc()
                        print(f"Error loading model: {error_details}")
                        return jsonify({
                            'error': f'Failed to initialize model: {str(e)}',
                            'details': error_details if app.debug else 'Enable debug mode for more details'
                        }), 503

                # Get class names, ensure it's not None
                class_names = app.config.get('CLASS_NAMES', [])
                if not class_names:
                    return jsonify({'error': 'Class names not configured'}), 503

                # Process video frames (numeric class IDs)
                frames_data, all_missing_ppe, all_detected = process_video(
                    filepath,
                    frame_interval_seconds=2,
                    model=model,
                    class_names=class_names
                )

                # Get class names mapping
                class_names = app.config.get('CLASS_NAMES', [])
                
                # Keep class names for display, convert detected_items to numeric for internal processing
                frames_data = convert_to_numeric(frames_data)
                all_missing_ppe = convert_to_numeric_list(all_missing_ppe)
                
                # Convert all_detected to class names for frontend display
                # all_detected might contain class names or numeric IDs
                all_detected_display = convert_ids_to_names(list(all_detected), class_names)

                # Cleanup uploaded file
                attempt_cleanup(filepath)

                # Debug logging
                print(f"DEBUG: all_detected raw: {all_detected}")
                print(f"DEBUG: all_detected_display: {all_detected_display}")
                print(f"DEBUG: class_names: {class_names[:5]}...")  # Show first 5 class names
                
                return jsonify({
                    'success': True,
                    'total_frames_processed': len(frames_data),
                    'frames': frames_data,
                    'all_missing_ppe': all_missing_ppe,
                    'all_detected_items': all_detected_display,  # Keep as class names for display
                    'summary': {
                        'total_frames': len(frames_data),
                        'missing_ppe_count': len(all_missing_ppe),
                        'detected_items_count': len(all_detected_display)
                    }
                })

            except Exception as e:
                import traceback
                error_details = traceback.format_exc()
                print(f"Error processing video: {error_details}")
                attempt_cleanup(filepath)
                return jsonify({
                    'error': f'Processing failed: {str(e)}',
                    'details': error_details if app.debug else 'Enable debug mode for more details'
                }), 500

        return jsonify({'error': 'Invalid file type'}), 400


def allowed_file(filename, allowed_extensions):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions


def attempt_cleanup(filepath, max_attempts=5):
    """Try deleting a file, retrying if it's locked"""
    for attempt in range(max_attempts):
        try:
            if os.path.exists(filepath):
                os.remove(filepath)
                return True
        except (PermissionError, OSError):
            time.sleep(0.1)
    return False


# Helpers to ensure numeric IDs
def convert_to_numeric(frames_data):
    """Convert detected items in frames_data to numeric IDs.

    This is defensive: if frames_data is None or contains unexpected
    values, we normalise to an empty list or skip malformed entries.
    """
    if not frames_data:
        return []

    for frame in frames_data:
        if not isinstance(frame, dict):
            # unexpected frame structure; skip
            continue

        items = frame.get('detected_items')
        if not items:
            frame['detected_items'] = []
            continue

        normalized = []
        for cls in items:
            try:
                normalized.append(int(cls))
            except (TypeError, ValueError):
                try:
                    # attempt float->int for numeric strings like '1.0'
                    normalized.append(int(float(cls)))
                except Exception:
                    # skip unparseable values
                    continue

        frame['detected_items'] = normalized

    return frames_data


def convert_to_numeric_list(class_list):
    """Convert a list of detected items to numeric IDs safely.

    Returns an empty list when input is None or empty, and skips
    unparseable elements.
    """
    if not class_list:
        return []

    out = []
    for cls in class_list:
        try:
            out.append(int(cls))
        except (TypeError, ValueError):
            try:
                out.append(int(float(cls)))
            except Exception:
                continue

    return out
