from flask import request, jsonify
import os
from werkzeug.utils import secure_filename
from utils.video_processor import process_video
import time

def analyze_absent_route(app):
    @app.route('/api/analyze-absent', methods=['POST'])
    def analyze_absent_only():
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
                # Process the video (1 frame every 2 seconds)
                frames_data, all_missing_ppe, all_detected = process_video(
                    filepath, 
                    frame_interval_seconds=2,
                    model=app.config['MODEL'],
                    class_names=app.config['CLASS_NAMES']
                )
                
                # Count occurrences
                missing_counts = {}
                detected_counts = {}
                
                for frame in frames_data:
                    for item in frame['missing_ppe']:
                        missing_counts[item] = missing_counts.get(item, 0) + 1
                    for item in frame['detected_classes']:
                        detected_counts[item] = detected_counts.get(item, 0) + 1
                
                # Clean up - ensure file is not in use
                attempt_cleanup(filepath)
                
                return jsonify({
                    'success': True,
                    'total_frames_processed': len(frames_data),
                    'all_missing_ppe': all_missing_ppe,
                    'all_detected_items': all_detected,
                    'missing_counts': missing_counts,
                    'detected_counts': detected_counts,
                    'summary': f"Found {len(all_missing_ppe)} missing PPE types and {len(all_detected)} detected items across {len(frames_data)} frames"
                })
                
            except Exception as e:
                # Clean up on error
                attempt_cleanup(filepath)
                return jsonify({'error': f'Processing failed: {str(e)}'}), 500
        
        return jsonify({'error': 'Invalid file type'}), 400

def allowed_file(filename, allowed_extensions):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in allowed_extensions

def attempt_cleanup(filepath, max_attempts=5):
    """Attempt to delete a file with retries to handle file locking issues"""
    for attempt in range(max_attempts):
        try:
            if os.path.exists(filepath):
                os.remove(filepath)
                return True
        except (PermissionError, OSError):
            time.sleep(0.1)  # Wait a bit before retrying
    return False