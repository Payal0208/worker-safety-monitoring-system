from flask import request, jsonify
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from datetime import datetime

def send_accident_alert_route(app):
    @app.route('/api/send-accident-alert', methods=['POST'])
    def send_accident_alert():
        try:
            data = request.get_json()
            
            # Extract data from request
            recipient = data.get('recipient')
            alert_level = data.get('alertLevel', 'warning')
            timestamp = data.get('timestamp', datetime.now().isoformat())
            file_name = data.get('fileName', 'Unknown')
            accident_areas = data.get('accidentAreas', [])
            threshold = data.get('threshold', 30)
            
            if not recipient:
                return jsonify({'success': False, 'error': 'Recipient email is required'}), 400
            
            # Validate that we have actual accident risk data
            if not accident_areas or len(accident_areas) == 0:
                return jsonify({
                    'success': False, 
                    'error': 'No accident risk areas detected',
                    'message': 'Please upload video or configure camera IP address to get real analysis data'
                }), 400
            
            # Validate email format
            import re
            email_regex = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
            if not re.match(email_regex, recipient):
                return jsonify({'success': False, 'error': 'Invalid email address format'}), 400
            
            # Get email credentials from environment
            email_user = os.getenv('EMAIL_USER', 'hdlukare@gmail.com')
            email_pass = os.getenv('EMAIL_PASS', 'nmuc hoih vuek otly')
            
            if not email_user or not email_pass:
                return jsonify({'success': False, 'error': 'Email credentials not configured'}), 500
            
            # Generate email content
            alert_color = '#dc3545' if alert_level == 'danger' else '#ffc107'
            alert_title = 'CRITICAL SAFETY ALERT' if alert_level == 'danger' else 'SAFETY WARNING'
            alert_badge = 'DANGER' if alert_level == 'danger' else 'WARNING'
            
            subject = f"{alert_title} - Accident Risk Detected"
            
            # Create HTML email body
            html_body = f"""
            <html>
                <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: {alert_color}; color: white; padding: 30px; text-align: center; border-radius: 10px;">
                        <h1>{alert_title}</h1>
                        <div style="background: rgba(255,255,255,0.2); padding: 10px; border-radius: 5px; margin: 20px 0;">
                            <span style="background: rgba(255,255,255,0.3); padding: 5px 15px; border-radius: 20px; font-weight: bold;">
                                {alert_badge}
                            </span>
                        </div>
                        <p style="font-size: 18px; margin: 0;">Accident Risk Detected in Workplace</p>
                    </div>
                    
                    <div style="padding: 20px; background: #f8f9fa; margin-top: 20px; border-radius: 10px;">
                        <h2>📊 Analysis Summary</h2>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>File Analyzed:</strong></td>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">{file_name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>Analysis Time:</strong></td>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>Risk Threshold:</strong></td>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">{threshold}%</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>High-Risk Areas Found:</strong></td>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6; color: {alert_color}; font-weight: bold;">{len(accident_areas)}</td>
                            </tr>
                        </table>
                    </div>

                    <div style="margin-top: 20px;">
                        <h2>🚨 Risk Areas Detected</h2>
                        {generate_risk_areas_html(accident_areas, alert_color, alert_level)}
                    </div>

                    <div style="background: #e9ecef; padding: 20px; border-radius: 10px; margin-top: 20px;">
                        <h3 style="color: #495057;">📋 Immediate Actions Required:</h3>
                        <ul style="margin: 10px 0; padding-left: 20px;">
                            <li>Review and address all identified safety violations immediately</li>
                            <li>Ensure all workers are wearing appropriate Personal Protective Equipment (PPE)</li>
                            <li>Conduct safety briefing with all personnel on site</li>
                            <li>Implement additional safety measures as needed</li>
                            <li>Document corrective actions taken</li>
                        </ul>
                    </div>

                    <div style="text-align: center; margin-top: 30px; padding: 20px; background: #2c3e50; color: white; border-radius: 10px;">
                        <h3>Safety First</h3>
                        <p>This alert was generated by the AI-Powered Safety Monitoring System</p>
                        <p style="font-size: 14px; margin: 0;">Report generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}</p>
                    </div>
                </body>
            </html>
            """
            
            # Create text version
            text_body = f"""
SAFETY ALERT - {alert_badge}

{alert_title}
Accident Risk Detected in Workplace

ANALYSIS SUMMARY:
- File Analyzed: {file_name}
- Analysis Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
- Risk Threshold: {threshold}%
- High-Risk Areas Found: {len(accident_areas)}

RISK AREAS DETECTED:
{generate_risk_areas_text(accident_areas)}

IMMEDIATE ACTIONS REQUIRED:
- Review and address all identified safety violations immediately
- Ensure all workers are wearing appropriate Personal Protective Equipment (PPE)
- Conduct safety briefing with all personnel on site
- Implement additional safety measures as needed
- Document corrective actions taken

This alert was generated by the AI-Powered Safety Monitoring System
Report generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
            """
            
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"Safety Monitoring System <{email_user}>"
            msg['To'] = recipient
            
            # Set priority for danger alerts
            if alert_level == 'danger':
                msg['X-Priority'] = '1'
                msg['X-MSMail-Priority'] = 'High'
                msg['Importance'] = 'high'
            
            # Create the text and HTML parts
            text_part = MIMEText(text_body, 'plain')
            html_part = MIMEText(html_body, 'html')
            
            # Add parts to message
            msg.attach(text_part)
            msg.attach(html_part)
            
            # Send email via Gmail SMTP
            try:
                print(f"📧 Sending accident alert email to {recipient}...")
                
                # Connect to Gmail SMTP server
                server = smtplib.SMTP('smtp.gmail.com', 587)
                server.starttls()  # Enable encryption
                server.login(email_user, email_pass)
                
                # Send email
                text = msg.as_string()
                server.sendmail(email_user, recipient, text)
                server.quit()
                
                print(f"✅ Accident alert email sent successfully to {recipient}")
                
                return jsonify({
                    'success': True,
                    'message': f'{alert_badge} safety alert sent successfully to {recipient}',
                    'details': {
                        'recipient': recipient,
                        'subject': subject,
                        'alert_level': alert_level,
                        'risk_areas_count': len(accident_areas),
                        'timestamp': datetime.now().isoformat(),
                        'email_provider': 'Gmail SMTP'
                    }
                })
                
            except smtplib.SMTPAuthenticationError:
                return jsonify({
                    'success': False,
                    'error': 'Email authentication failed',
                    'message': 'Please check email credentials or enable app passwords for Gmail'
                }), 500
            
            except smtplib.SMTPException as e:
                return jsonify({
                    'success': False,
                    'error': 'Failed to send email',
                    'message': f'SMTP error: {str(e)}'
                }), 500
            
        except Exception as e:
            print(f"❌ Accident alert error: {str(e)}")
            return jsonify({
                'success': False,
                'error': f'Failed to send accident alert: {str(e)}'
            }), 500

def generate_risk_areas_html(accident_areas, alert_color, alert_level):
    """Generate HTML for risk areas"""
    html = ""
    for index, area in enumerate(accident_areas):
        background_color = '#ffe6e6' if alert_level == 'danger' else '#fff9e6'
        
        html += f"""
        <div style="border: 2px solid {alert_color}; border-radius: 8px; padding: 15px; margin: 10px 0; background: {background_color};">
            <h3 style="margin-top: 0; color: {alert_color};">
                {'Frame at ' + str(area.get('timestamp', '')) + 's' if area.get('type') == 'frame' else f'Risk Area {index + 1}'}
                <span style="float: right; background: {alert_color}; color: white; padding: 5px 10px; border-radius: 15px; font-size: 14px;">
                    {area.get('riskScore', 'High')}% Risk
                </span>
            </h3>
            <div style="background: white; padding: 15px; border-radius: 5px; margin: 10px 0;">
                <h4 style="color: #495057; margin-bottom: 10px;">🔍 Safety Issues Identified:</h4>
                <ul style="margin: 0; padding-left: 20px;">
        """
        
        reasons = area.get('reasons', ['High accident risk detected'])
        for reason in reasons:
            html += f"<li style='margin: 5px 0;'>{reason}</li>"
        
        html += "</ul>"
        
        if area.get('confidence'):
            confidence = float(area['confidence']) * 100
            html += f"<p style='margin-top: 15px; font-size: 14px; color: #6c757d;'><strong>AI Confidence:</strong> {confidence:.1f}%</p>"
        
        html += "</div></div>"
    
    return html

def generate_risk_areas_text(accident_areas):
    """Generate text version for risk areas"""
    text = ""
    for index, area in enumerate(accident_areas):
        area_name = f"Frame at {area.get('timestamp', '')}s" if area.get('type') == 'frame' else f"Risk Area {index + 1}"
        risk_score = area.get('riskScore', 'High')
        
        text += f"{index + 1}. {area_name} - {risk_score}% Risk\n"
        text += "   Safety Issues:\n"
        
        reasons = area.get('reasons', ['High accident risk detected'])
        for reason in reasons:
            text += f"   - {reason}\n"
        
        if area.get('confidence'):
            confidence = float(area['confidence']) * 100
            text += f"   AI Confidence: {confidence:.1f}%\n"
        
        text += "\n"
    
    return text