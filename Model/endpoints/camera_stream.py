from flask import request, jsonify, Response, send_file
import cv2
import time
import numpy as np
from utils.video_processor import process_frame
import base64
import threading
from collections import defaultdict
import os
import glob
import re

# Global camera connections pool
camera_connections = {}
camera_locks = defaultdict(threading.Lock)

def suggest_camera_urls(camera_ip):
    """Suggest common camera URL formats based on the input"""
    suggestions = []
    
    # Clean the input
    clean_ip = camera_ip.replace('http://', '').replace('rtsp://', '')
    
    # Extract base IP if it contains paths
    if '/' in clean_ip:
        base_ip = clean_ip.split('/')[0]
    else:
        base_ip = clean_ip
    
    # Remove port if present for base suggestions
    if ':' in base_ip:
        ip_only = base_ip.split(':')[0]
        suggestions.extend([
            f"For IP Webcam app: {ip_only}:8080/video",
            f"For DroidCam: {ip_only}:4747/video", 
            f"For standard IP camera: {ip_only}/mjpegfeed",
            f"For RTSP camera: rtsp://{ip_only}:554/stream"
        ])
    else:
        suggestions.extend([
            f"For IP Webcam app: {base_ip}:8080/video",
            f"For DroidCam: {base_ip}:4747/video",
            f"For standard IP camera: {base_ip}/mjpegfeed", 
            f"For RTSP camera: rtsp://{base_ip}:554/stream"
        ])
    
    return suggestions

def get_camera_connection(camera_ip):
    """Get or create a camera connection with improved reliability"""
    with camera_locks[camera_ip]:
        if camera_ip not in camera_connections:
            # Handle different camera IP formats
            if camera_ip.startswith('http://') or camera_ip.startswith('rtsp://'):
                # Camera IP already includes protocol
                connection_urls = [camera_ip]
            elif ':' in camera_ip and '/video' in camera_ip:
                # Mobile phone camera app format (like IP Webcam)
                base_ip = camera_ip.replace('/video', '')
                connection_urls = [
                    f"http://{camera_ip}",  # Original format
                    f"http://{base_ip}/video",  # Standard path
                    f"http://{base_ip}/mjpegfeed",  # MJPEG feed
                    f"http://{base_ip}/videostream.cgi",  # Common IP cam path
                    f"http://{base_ip}:8080/video"  # Alternative port
                ]
            else:
                # Standard IP address formats
                connection_urls = [
                    f"http://{camera_ip}",
                    f"http://{camera_ip}/video",
                    f"http://{camera_ip}/mjpegfeed",
                    f"http://{camera_ip}:8080/video",
                    f"rtsp://{camera_ip}",
                    f"rtsp://{camera_ip}:554/stream"
                ]
            
            for url in connection_urls:
                try:
                    print(f"Attempting to connect to: {url}")
                    cap = cv2.VideoCapture(url)
                    cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)  # Reduce latency
                    
                    # Set connection timeout if available
                    try:
                        cap.set(cv2.CAP_PROP_TIMEOUT, 5000)  # 5 second timeout
                    except AttributeError:
                        # CAP_PROP_TIMEOUT not available in this OpenCV version
                        pass
                    
                    if cap.isOpened():
                        # Test if we can actually read a frame with timeout
                        import time
                        start_time = time.time()
                        ret, frame = cap.read()
                        
                        # Manual timeout check (5 seconds)
                        if time.time() - start_time > 5:
                            print(f"Connection to {url} timed out")
                            cap.release()
                            continue
                        
                        if ret and frame is not None:
                            camera_connections[camera_ip] = cap
                            print(f"Successfully connected to camera at {url}")
                            print(f"Frame shape: {frame.shape}")
                            return cap
                        else:
                            print(f"Failed to read frame from {url}")
                            cap.release()
                    else:
                        print(f"Failed to open {url}")
                        cap.release()
                except Exception as e:
                    print(f"Failed to connect to {url}: {e}")
                    continue
            
            print(f"Failed to connect to camera {camera_ip} with any URL format")
            suggestions = suggest_camera_urls(camera_ip)
            print("Suggested formats to try:")
            for suggestion in suggestions:
                print(f"  - {suggestion}")
            return None
        
        cap = camera_connections[camera_ip]
        if not cap.isOpened():
            # Clean up and try reconnecting
            if camera_ip in camera_connections:
                del camera_connections[camera_ip]
            return get_camera_connection(camera_ip)  # Recursive call to reconnect
        
        return cap

def release_camera_connection(camera_ip):
    """Release camera connection"""
    with camera_locks[camera_ip]:
        if camera_ip in camera_connections:
            camera_connections[camera_ip].release()
            del camera_connections[camera_ip]

def camera_stream_route(app):
    @app.route('/api/camera/validate', methods=['POST'])
    def validate_camera():
        """Validate camera connection and suggest formats"""
        try:
            data = request.get_json()
            camera_ip = data.get('cameraIP')
            
            if not camera_ip:
                return jsonify({'success': False, 'error': 'Camera IP is required'}), 400
            
            # Test connection with improved function
            cap = get_camera_connection(camera_ip)
            if cap:
                # Clean up test connection
                release_camera_connection(camera_ip)
                return jsonify({
                    'success': True,
                    'message': 'Camera connection successful',
                    'camera_ip': camera_ip
                })
            else:
                suggestions = suggest_camera_urls(camera_ip)
                return jsonify({
                    'success': False,
                    'error': f'Cannot connect to camera {camera_ip}',
                    'suggestions': suggestions
                }), 400
                
        except Exception as e:
            return jsonify({'success': False, 'error': f'Validation failed: {str(e)}'}), 500
    
    @app.route('/api/camera/start-stream', methods=['POST'])
    def start_camera_stream():
        """Start IP camera stream and return stream info"""
        try:
            data = request.get_json()
            camera_ip = data.get('cameraIP')
            
            if not camera_ip:
                return jsonify({'success': False, 'error': 'Camera IP is required'}), 400
            
            # Validate camera connection with improved function
            cap = get_camera_connection(camera_ip)
            if not cap:
                suggestions = suggest_camera_urls(camera_ip)
                return jsonify({
                    'success': False, 
                    'error': f'Cannot connect to camera {camera_ip}. Check IP and try suggested formats.',
                    'suggestions': suggestions
                }), 400
            
            # Don't release connection, keep it for streaming
            return jsonify({
                'success': True,
                'message': 'Camera connection successful',
                'stream_url': camera_ip,
                'status': 'ready'
            })
                
        except Exception as e:
            return jsonify({'success': False, 'error': f'Stream setup failed: {str(e)}'}), 500
    
    @app.route('/api/camera/capture-frame', methods=['POST'])
    def capture_and_analyze_frame():
        """Capture a frame from IP camera and analyze it"""
        try:
            data = request.get_json()
            camera_ip = data.get('cameraIP')
            
            if not camera_ip:
                return jsonify({'success': False, 'error': 'Camera IP is required'}), 400
            
            # Get persistent camera connection
            cap = get_camera_connection(camera_ip)
            if not cap:
                suggestions = suggest_camera_urls(camera_ip)
                error_msg = f'Cannot connect to camera {camera_ip}. Try these formats: {"; ".join(suggestions[:2])}'
                return jsonify({'success': False, 'error': error_msg}), 400
            
            # Capture frame from persistent connection
            with camera_locks[camera_ip]:
                ret, frame = cap.read()
            
            if not ret:
                # Try to reconnect once
                release_camera_connection(camera_ip)
                cap = get_camera_connection(camera_ip)
                if not cap:
                    return jsonify({'success': False, 'error': 'Failed to capture frame - camera disconnected. Please check camera status.'}), 400
                
                with camera_locks[camera_ip]:
                    ret, frame = cap.read()
                
                if not ret:
                    return jsonify({'success': False, 'error': 'Failed to capture frame. Camera may be busy or disconnected.'}), 400
            
            # Process frame for PPE detection
            try:
                # Use the existing frame processing logic
                model = app.config['MODEL']
                class_names = app.config['CLASS_NAMES']
                
                processed_frame, detected_classes, missing_ppe = process_frame(
                    frame, model, class_names
                )
                
                # Create analyzed_frames directory if it doesn't exist
                analyzed_frames_dir = os.path.join(os.path.dirname(__file__), '..', 'analyzed_frames')
                os.makedirs(analyzed_frames_dir, exist_ok=True)
                
                # Generate unique filename with timestamp
                timestamp = time.strftime('%Y%m%d_%H%M%S')
                safe_camera_ip = camera_ip.replace(':', '_').replace('.', '_')
                filename = f"camera_{safe_camera_ip}_{timestamp}.jpg"
                filepath = os.path.join(analyzed_frames_dir, filename)
                
                # Save processed frame to disk
                cv2.imwrite(filepath, processed_frame)
                
                # Convert processed frame to base64 for frontend display
                encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), 90]
                _, buffer = cv2.imencode('.jpg', processed_frame, encode_param)
                frame_base64 = base64.b64encode(buffer).decode('utf-8')
                
                # Calculate missing PPE items
                all_missing_ppe = list(set(missing_ppe)) if missing_ppe else []
                all_detected_items = list(set(detected_classes)) if detected_classes else []
                
                return jsonify({
                    'success': True,
                    'timestamp': time.strftime('%Y-%m-%d %H:%M:%S'),
                    'frame': frame_base64,
                    'detected_classes': detected_classes,
                    'missing_ppe': missing_ppe,
                    'all_missing_ppe': all_missing_ppe,
                    'all_detected_items': all_detected_items,
                    'total_detected': len(detected_classes),
                    'total_missing': len(missing_ppe),
                    'frame_size': len(frame_base64),
                    'saved_path': filepath,
                    'filename': filename
                })
                
            except Exception as e:
                return jsonify({'success': False, 'error': f'Frame analysis failed: {str(e)}'}), 500
                
        except Exception as e:
            return jsonify({'success': False, 'error': f'Frame capture failed: {str(e)}'}), 500
    
    @app.route('/api/camera/live-feed/<path:camera_ip>')
    def live_video_feed(camera_ip):
        """Continuous live video stream from IP camera"""
        def generate_frames():
            cap = None
            try:
                # Decode the camera IP if it was URL encoded
                import urllib.parse
                camera_ip_decoded = urllib.parse.unquote(camera_ip)
                
                # Use the improved connection function for live feed too
                cap = get_camera_connection(camera_ip_decoded)
                
                if not cap:
                    yield (b'--frame\r\n'
                           b'Content-Type: text/plain\r\n\r\n'
                           b'Camera connection failed\r\n')
                    return
                
                while True:
                    ret, frame = cap.read()
                    if not ret:
                        # Try to reconnect
                        cap.release()
                        cap = cv2.VideoCapture(f"http://{camera_ip_decoded}")
                        if not cap.isOpened():
                            break
                        continue
                    
                    # Resize frame for better streaming performance
                    height, width = frame.shape[:2]
                    if width > 640:
                        scale = 640 / width
                        new_width = 640
                        new_height = int(height * scale)
                        frame = cv2.resize(frame, (new_width, new_height))
                    
                    # Encode frame to JPEG with compression
                    encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), 80]
                    ret, buffer = cv2.imencode('.jpg', frame, encode_param)
                    
                    if ret:
                        frame_bytes = buffer.tobytes()
                        yield (b'--frame\r\n'
                               b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')
                    
                    time.sleep(0.033)  # ~30 FPS
                    
            except Exception as e:
                error_message = f'Stream error: {str(e)}\r\n'
                yield (b'--frame\r\n'
                       b'Content-Type: text/plain\r\n\r\n' + 
                       error_message.encode())
            finally:
                if cap:
                    cap.release()
        
        return Response(generate_frames(),
                       mimetype='multipart/x-mixed-replace; boundary=frame')
    
    @app.route('/api/camera/stop-stream', methods=['POST'])
    def stop_camera_stream():
        """Stop camera stream and clean up connections"""
        try:
            data = request.get_json()
            camera_ip = data.get('cameraIP')
            
            if camera_ip:
                release_camera_connection(camera_ip)
                return jsonify({
                    'success': True,
                    'message': 'Camera stream stopped and connection cleaned up'
                })
            else:
                return jsonify({'success': False, 'error': 'Camera IP is required'}), 400
                
        except Exception as e:
            return jsonify({'success': False, 'error': f'Failed to stop stream: {str(e)}'}), 500
    
    @app.route('/api/camera/analyzed-frames', methods=['GET'])
    def get_analyzed_frames():
        """Get list of saved analyzed frames"""
        try:
            analyzed_frames_dir = os.path.join(os.path.dirname(__file__), '..', 'analyzed_frames')
            
            if not os.path.exists(analyzed_frames_dir):
                return jsonify({
                    'success': True,
                    'frames': [],
                    'message': 'No analyzed frames directory found'
                })
            
            # Get all jpg files in the analyzed frames directory
            frame_files = glob.glob(os.path.join(analyzed_frames_dir, '*.jpg'))
            
            # Sort by modification time (newest first)
            frame_files.sort(key=lambda x: os.path.getmtime(x), reverse=True)
            
            # Limit to last 50 frames to avoid memory issues
            frame_files = frame_files[:50]
            
            frames_info = []
            for filepath in frame_files:
                filename = os.path.basename(filepath)
                file_stats = os.stat(filepath)
                frames_info.append({
                    'filename': filename,
                    'filepath': filepath,
                    'size': file_stats.st_size,
                    'created': time.strftime('%Y-%m-%d %H:%M:%S', time.localtime(file_stats.st_mtime))
                })
            
            return jsonify({
                'success': True,
                'frames': frames_info,
                'total_count': len(frames_info)
            })
            
        except Exception as e:
            return jsonify({'success': False, 'error': f'Failed to get analyzed frames: {str(e)}'}), 500
    
    @app.route('/api/camera/analyzed-frames/<filename>')
    def serve_analyzed_frame(filename):
        """Serve a specific analyzed frame image"""
        try:
            analyzed_frames_dir = os.path.join(os.path.dirname(__file__), '..', 'analyzed_frames')
            filepath = os.path.join(analyzed_frames_dir, filename)
            
            if not os.path.exists(filepath):
                return jsonify({'success': False, 'error': 'Frame not found'}), 404
            
            return send_file(filepath, mimetype='image/jpeg')
            
        except Exception as e:
            return jsonify({'success': False, 'error': f'Failed to serve frame: {str(e)}'}), 500