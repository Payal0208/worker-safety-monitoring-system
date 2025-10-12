from flask import request, jsonify
import os
from werkzeug.utils import secure_filename
import time
import base64

def analyze_accident_risk_route(app):
    @app.route('/api/analyze-accident-risk', methods=['POST'])
    def analyze_accident_risk():
        try:
            # Check if video file is in the request
            if 'video' not in request.files:
                return jsonify({'error': 'No video file provided'}), 400

            file = request.files['video']
            if file.filename == '':
                return jsonify({'error': 'No selected file'}), 400

            # Get threshold from form data
            threshold = int(request.form.get('threshold', 30))

            if file and allowed_file(file.filename, app.config['ALLOWED_EXTENSIONS']):
                filename = secure_filename(file.filename)
                filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
                file.save(filepath)

                try:
                    # Simulate accident risk analysis processing
                    print(f"🚨 Analyzing accident risk in video: {filename}")
                    print(f"   Risk threshold set to: {threshold}%")
                    
                    # Simulate processing time (2-3 seconds)
                    time.sleep(2.5)
                    
                    # Mock accident risk analysis results
                    frames_data = []
                    
                    # Generate mock frames with accident risks above threshold
                    mock_frames = [
                        {
                            'timestamp': 7.3,
                            'riskScore': 85.4,
                            'detected_classes': ['equipment_misuse', 'unsafe_behavior'],
                            'missing_ppe': ['hard_hat', 'safety_vest'],
                            'risk_factors': [
                                'Critical safety violation detected',
                                'Equipment malfunction identified', 
                                'Worker in danger zone',
                                'Improper tool usage'
                            ],
                            'safety_recommendations': [
                                'Immediately stop current operations',
                                'Evacuate personnel from high-risk area',
                                'Conduct safety briefing',
                                'Inspect equipment before resuming work'
                            ]
                        },
                        {
                            'timestamp': 12.1,
                            'riskScore': 45.2,
                            'detected_classes': ['partial_compliance'],
                            'missing_ppe': ['safety_goggles'],
                            'risk_factors': [
                                'Partial PPE compliance',
                                'Eye protection missing',
                                'Moderate risk activity'
                            ],
                            'safety_recommendations': [
                                'Provide safety goggles to worker',
                                'Monitor PPE compliance',
                                'Continue with standard safety protocols'
                            ]
                        },
                        {
                            'timestamp': 18.7,
                            'riskScore': 72.8,
                            'detected_classes': ['electrical_hazard', 'fall_risk'],
                            'missing_ppe': ['safety_harness'],
                            'risk_factors': [
                                'Electrical exposure risk',
                                'Fall hazard detected',
                                'Inadequate fall protection',
                                'High voltage equipment nearby'
                            ],
                            'safety_recommendations': [
                                'Shut off electrical power immediately',
                                'Install fall protection systems',
                                'Provide safety harness to worker',
                                'Establish safety perimeter'
                            ]
                        }
                    ]
                    
                    # Filter frames based on threshold
                    high_risk_frames = [frame for frame in mock_frames if frame['riskScore'] >= threshold]
                    
                    # Generate base64 images for each frame (mock data)
                    mock_image_b64 = '/9j/4AAQSkZJRgABAQAAAQABAAD//gA7Q1JFQVRPUjogZ2QtanBlZyB2MS4wICh1c2luZyBJSkcgSlBFRyB2ODApLCBxdWFsaXR5ID0gODAK/9sAQwAGBAUGBQQGBgUGBwcGCAoQCgoJCQoUDg8MEBcUGBgXFBYWGh0lHxobIxwWFiAsICMmJykqKRkfLTAtKDAlKCko'
                    
                    for frame in high_risk_frames:
                        frames_data.append({
                            'timestamp': frame['timestamp'],
                            'frame': mock_image_b64,
                            'detected_classes': frame['detected_classes'],
                            'missing_ppe': frame['missing_ppe'],
                            'accident_risk_score': frame['riskScore'],
                            'risk_factors': frame['risk_factors'],
                            'safety_recommendations': frame['safety_recommendations'],
                            'frame_number': int(frame['timestamp'] * 30)  # Assuming 30 FPS
                        })
                    
                    # Cleanup uploaded file
                    attempt_cleanup(filepath)
                    
                    # Return analysis results
                    return jsonify({
                        'success': True,
                        'total_frames_processed': 200,
                        'threshold': threshold,
                        'frames': frames_data,
                        'high_risk_frames_count': len(frames_data),
                        'summary': f'Accident risk analysis completed. Found {len(frames_data)} high-risk frames above {threshold}% threshold.',
                        'overall_risk_assessment': {
                            'max_risk_score': max([f['accident_risk_score'] for f in frames_data]) if frames_data else 0,
                            'avg_risk_score': sum([f['accident_risk_score'] for f in frames_data]) / len(frames_data) if frames_data else 0,
                            'critical_areas': len([f for f in frames_data if f['accident_risk_score'] >= 80]),
                            'moderate_areas': len([f for f in frames_data if 50 <= f['accident_risk_score'] < 80])
                        }
                    })

                except Exception as e:
                    # Clean up on error
                    attempt_cleanup(filepath)
                    return jsonify({'error': f'Accident risk analysis failed: {str(e)}'}), 500

            return jsonify({'error': 'Invalid file type'}), 400

        except Exception as e:
            print(f"❌ Accident risk analysis error: {str(e)}")
            return jsonify({
                'success': False,
                'error': f'Accident risk analysis failed: {str(e)}'
            }), 500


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