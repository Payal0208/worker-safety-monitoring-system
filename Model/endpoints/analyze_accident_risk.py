from flask import request, jsonify
import os
from werkzeug.utils import secure_filename
import time
import base64
import cv2
import numpy as np
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime
# reuse image processing helper from analyze_images
from endpoints.analyze_images import process_single_image, allowed_image_file

def analyze_accident_risk_route(app):
    @app.route('/api/analyze-accident-risk', methods=['POST'])
    def analyze_accident_risk():
        try:
            # Accept video (key 'video'), single file (key 'file') or multiple images (key 'images')
            files_present = request.files
            if not files_present:
                return jsonify({'error': 'No file(s) provided'}), 400

            # Get threshold from form data
            try:
                threshold = float(request.form.get('threshold', 30))
            except Exception:
                threshold = 30.0

            frames_data = []

            # Helper: send automatic email if high-risk frames found
            def try_send_email(accident_areas, filename):
                if not accident_areas:
                    return
                recipient = os.getenv('ACCIDENT_ALERT_RECIPIENT') or request.form.get('recipient') or os.getenv('EMAIL_RECIPIENT') or os.getenv('EMAIL_USER') or 'hdlukare@gmail.com'
                email_user = os.getenv('EMAIL_USER')
                email_pass = os.getenv('EMAIL_PASS')
                if not email_user or not email_pass or not recipient:
                    print('Email not configured - skipping automatic email send')
                    return

                try:
                    alert_level = 'danger' if max([float(a.get('accident_risk_score', a.get('riskScore', 0))) for a in accident_areas]) >= 70 else 'warning'
                    subject = f"Safety Alert - Accident Risk Detected ({alert_level.upper()})"
                    text_body = f"Accident risk detected in {filename or 'uploaded file'}\n\nSummary:\n- High risk areas: {len(accident_areas)}\n- Threshold: {threshold}%\n- Time: {datetime.now().isoformat()}\n\nTop items:\n"
                    for i, a in enumerate(accident_areas[:5]):
                        score = a.get('accident_risk_score') or a.get('riskScore') or 0
                        text_body += f"{i+1}. score: {score} - reasons: {a.get('risk_factors') or a.get('reasons') or []}\n"

                    msg = MIMEMultipart('alternative')
                    msg['Subject'] = subject
                    msg['From'] = email_user
                    msg['To'] = recipient
                    msg.attach(MIMEText(text_body, 'plain'))

                    server = smtplib.SMTP('smtp.gmail.com', 587)
                    server.starttls()
                    server.login(email_user, email_pass)
                    server.sendmail(email_user, recipient, msg.as_string())
                    server.quit()
                    print(f"Automatic accident alert emailed to {recipient}")
                except Exception as e:
                    print(f"Failed to send automatic accident alert: {e}")

            # Priority: images (key 'images'), then single file under 'file' or 'video'
            if 'images' in request.files and len(request.files.getlist('images')) > 0:
                files = request.files.getlist('images')
                for file in files:
                    if file and allowed_image_file(file.filename, app.config['ALLOWED_IMAGE_EXTENSIONS']):
                        try:
                            file_bytes = np.frombuffer(file.read(), np.uint8)
                            frame = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
                            if frame is None:
                                continue
                            result = process_single_image(frame, app.config['MODEL'], app.config['CLASS_NAMES'])
                            # normalize to accident analysis fields
                            frames_data.append({
                                'timestamp': result.get('timestamp', None),
                                'frame': result.get('frame'),
                                'detected_classes': result.get('detected_classes', []),
                                'missing_ppe': result.get('missing_ppe', []),
                                'accident_risk_score': float(result.get('riskScore', 0)) if result.get('riskScore') else 0,
                                'risk_factors': [],
                                'safety_recommendations': [],
                                'frame_number': 0
                            })

                        except Exception as e:
                            print(f"Error processing image {file.filename}: {e}")
                            continue

            else:
                # single file (either 'file' or 'video')
                key = 'file' if 'file' in request.files else ('video' if 'video' in request.files else None)
                if key is None:
                    return jsonify({'error': 'No valid file provided'}), 400

                file = request.files[key]
                if file.filename == '':
                    return jsonify({'error': 'No selected file'}), 400

                filename = secure_filename(file.filename)
                ext = filename.rsplit('.', 1)[-1].lower() if '.' in filename else ''

                # If image extension, process as single image
                if ext in app.config.get('ALLOWED_IMAGE_EXTENSIONS', set()):
                    try:
                        file_bytes = np.frombuffer(file.read(), np.uint8)
                        frame = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)
                        if frame is None:
                            return jsonify({'error': 'Invalid image data'}), 400
                        result = process_single_image(frame, app.config['MODEL'], app.config['CLASS_NAMES'])
                        frames_data.append({
                            'timestamp': result.get('timestamp', None),
                            'frame': result.get('frame'),
                            'detected_classes': result.get('detected_classes', []),
                            'missing_ppe': result.get('missing_ppe', []),
                            'accident_risk_score': float(result.get('riskScore', 0)) if result.get('riskScore') else 0,
                            'risk_factors': [],
                            'safety_recommendations': [],
                            'frame_number': 0
                        })
                    except Exception as e:
                        return jsonify({'error': f'Error processing image: {str(e)}'}), 500

                # else: treat as video (keep existing mock behavior but accept key names 'file' or 'video')
                elif ext in app.config.get('ALLOWED_EXTENSIONS', set()):
                    # save file to disk and run mock processing
                    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
                    file.save(filepath)
                    try:
                        print(f"🚨 Analyzing accident risk in video: {filename}")
                        print(f"   Risk threshold set to: {threshold}%")
                        time.sleep(2)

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

                        high_risk_frames = [frame for frame in mock_frames if frame['riskScore'] >= threshold]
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
                                'frame_number': int(frame['timestamp'] * 30)
                            })

                        # cleanup
                        attempt_cleanup(filepath)
                    except Exception as e:
                        attempt_cleanup(filepath)
                        return jsonify({'error': f'Accident risk analysis failed: {str(e)}'}), 500
                else:
                    return jsonify({'error': 'Invalid file type'}), 400

            # After processing, compute overall assessment
            high_risk_count = len([f for f in frames_data if float(f.get('accident_risk_score', f.get('riskScore', 0))) >= threshold])

            # Try automatic email send in background (best-effort)
            try:
                if high_risk_count > 0:
                    try_send_email([f for f in frames_data if float(f.get('accident_risk_score', f.get('riskScore', 0))) >= threshold], filename if 'filename' in locals() else None)
            except Exception as e:
                print(f"Automatic email sender error: {e}")

            return jsonify({
                'success': True,
                'total_frames_processed': len(frames_data),
                'threshold': threshold,
                'frames': frames_data,
                'high_risk_frames_count': high_risk_count,
                'summary': f'Accident risk analysis completed. Found {high_risk_count} high-risk frames above {threshold}% threshold.',
                'overall_risk_assessment': {
                    'max_risk_score': max([float(f.get('accident_risk_score', f.get('riskScore', 0))) for f in frames_data]) if frames_data else 0,
                    'avg_risk_score': (sum([float(f.get('accident_risk_score', f.get('riskScore', 0))) for f in frames_data]) / len(frames_data)) if frames_data else 0,
                    'critical_areas': len([f for f in frames_data if float(f.get('accident_risk_score', f.get('riskScore', 0))) >= 80]),
                    'moderate_areas': len([f for f in frames_data if 50 <= float(f.get('accident_risk_score', f.get('riskScore', 0))) < 80])
                }
            })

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