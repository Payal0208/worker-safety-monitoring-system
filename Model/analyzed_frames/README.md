# Analyzed Frames Directory

This directory stores captured and analyzed frames from IP camera sessions.

## Features:
- Frames are automatically saved when captured from IP cameras
- Each frame is processed with PPE detection AI model
- Files are named with timestamp and camera IP for easy identification
- Frames can be loaded and viewed in the frontend interface

## File Naming Convention:
`camera_{sanitized_ip}_{timestamp}.jpg`

Example: `camera_192_168_1_100_20241012_143025.jpg`

## Usage:
1. Connect to IP camera in the PPE Detection System
2. Start live stream and capture analysis
3. Frames are automatically saved here
4. Use "Load Saved Frames" button to view previously captured frames

## Storage Management:
- Frontend limits display to last 50 frames for performance
- Consider periodically cleaning old frames to manage disk space