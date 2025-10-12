from flask import request, jsonify
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from datetime import datetime

def send_ppe_alert_route(app):
    @app.route('/api/send-ppe-alert', methods=['POST'])
    def send_ppe_alert():
        try:
            data = request.get_json()
            
            # Extract data from request
            recipient = data.get('recipient')
            alert_level = data.get('alertLevel', 'warning')
            timestamp = data.get('timestamp', datetime.now().isoformat())
            file_name = data.get('fileName', 'Unknown')
            missing_ppe = data.get('missingPPE', [])
            alert_type = data.get('type', 'ppe_violation')
            
            if not recipient:
                return jsonify({'success': False, 'error': 'Recipient email is required'}), 400
            
            # Allow sending analysis reports even when no violations detected
            # If no missing_ppe provided, this will be an analysis report instead of violation alert
            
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
            
            # Build missing PPE list
            missing_items = []
            if isinstance(missing_ppe, list):
                for item in missing_ppe:
                    if isinstance(item, dict):
                        item_name = item.get('item', 'Unknown item')
                        severity = item.get('severity', 'medium')
                        location = item.get('location', 'Unknown location')
                        time_detected = item.get('timestamp', 'Unknown time')
                        missing_items.append(f"- {item_name} (Severity: {severity}) at {location} - {time_detected}")
                    else:
                        missing_items.append(f"- {item}")
            
            # Determine if this is a violation alert or analysis report
            has_violations = missing_items and len(missing_items) > 0
            
            # Create email subject
            if has_violations:
                subject = f"PPE Safety Alert - {alert_level.upper()}"
                alert_color = '#ffc107' if alert_level == 'warning' else '#dc3545'
                header_title = "PPE SAFETY VIOLATION DETECTED"
                header_subtitle = "Personal Protective Equipment Violations Found"
            else:
                subject = f"PPE Analysis Report - All Clear"
                alert_color = '#28a745'
                header_title = "PPE ANALYSIS REPORT"
                header_subtitle = "Safety Analysis Completed - No Violations Detected"
            
            current_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            missing_items_html = ''.join(f'<li style="margin: 5px 0;">{item}</li>' for item in missing_items)
            
            html_body = f"""
            <html>
                <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background: {alert_color}; color: white; padding: 30px; text-align: center; border-radius: 10px;">
                        <h1>{header_title}</h1>
                        <p style="font-size: 18px; margin: 0;">{header_subtitle}</p>
                    </div>
                    
                    <div style="padding: 20px; background: #f8f9fa; margin-top: 20px; border-radius: 10px;">
                        <h2>Analysis Summary</h2>
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>File Analyzed:</strong></td>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">{file_name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>Analysis Time:</strong></td>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;">{current_time}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>Alert Level:</strong></td>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6; color: {alert_color}; font-weight: bold;">{alert_level.upper()}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6;"><strong>{"Missing PPE Items:" if has_violations else "PPE Compliance Status:"}</strong></td>
                                <td style="padding: 8px; border-bottom: 1px solid #dee2e6; color: {alert_color}; font-weight: bold;">{f"{len(missing_items)} violations found" if has_violations else "All PPE detected - Compliant"}</td>
                            </tr>
                        </table>
                    </div>"""
            
            # Add conditional sections based on violation status
            if has_violations:
                html_body += f"""
                    <div style="margin-top: 20px;">
                        <h2>Missing PPE Items</h2>
                        <div style="border: 2px solid {alert_color}; border-radius: 8px; padding: 15px; margin: 10px 0; background: #fff9e6;">
                            <ul style="margin: 0; padding-left: 20px;">
                                {missing_items_html}
                            </ul>
                        </div>
                    </div>

                    <div style="background: #e9ecef; padding: 20px; border-radius: 10px; margin-top: 20px;">
                        <h3 style="color: #495057;">Immediate Actions Required:</h3>
                        <ul style="margin: 10px 0; padding-left: 20px;">
                            <li>Stop work immediately in affected areas</li>
                            <li>Provide missing PPE to all workers</li>
                            <li>Conduct PPE safety briefing</li>
                            <li>Verify proper PPE usage before resuming work</li>
                            <li>Document PPE compliance verification</li>
                        </ul>
                    </div>"""
            else:
                html_body += f"""
                    <div style="margin-top: 20px;">
                        <h2>PPE Compliance Status</h2>
                        <div style="border: 2px solid {alert_color}; border-radius: 8px; padding: 15px; margin: 10px 0; background: #e8f5e8;">
                            <p style="margin: 0; color: {alert_color}; font-weight: bold; text-align: center;">All required PPE items detected - Workplace is compliant</p>
                        </div>
                    </div>

                    <div style="background: #d4edda; padding: 20px; border-radius: 10px; margin-top: 20px;">
                        <h3 style="color: #155724;">Recommended Actions:</h3>
                        <ul style="margin: 10px 0; padding-left: 20px;">
                            <li>Continue maintaining current safety standards</li>
                            <li>Regularly check PPE condition and fit</li>
                            <li>Document compliance for safety records</li>
                            <li>Remind workers to maintain PPE usage</li>
                            <li>Schedule regular PPE safety training</li>
                        </ul>
                    </div>"""

            # Add footer
            html_body += f"""
                    <div style="text-align: center; margin-top: 30px; padding: 20px; background: #2c3e50; color: white; border-radius: 10px;">
                        <h3>Safety First - PPE Saves Lives</h3>
                        <p>This alert was generated by the AI-Powered Safety Monitoring System</p>
                        <p style="font-size: 14px; margin: 0;">Report generated: {current_time}</p>
                    </div>
                </body>
            </html>
            """
            
            # Create text version
            missing_items_text = '\n'.join(missing_items)
            current_time = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
            
            if has_violations:
                text_body = f"""
PPE SAFETY VIOLATION DETECTED

Alert Level: {alert_level.upper()}
File Analyzed: {file_name}
Analysis Time: {current_time}
Missing PPE Items: {len(missing_items)}

MISSING PPE ITEMS:
{missing_items_text}

IMMEDIATE ACTIONS REQUIRED:
- Stop work immediately in affected areas
- Provide missing PPE to all workers
- Conduct PPE safety briefing
- Verify proper PPE usage before resuming work
- Document PPE compliance verification

This alert was generated by the AI-Powered Safety Monitoring System
Report generated: {current_time}
                """
            else:
                text_body = f"""
PPE ANALYSIS REPORT - ALL CLEAR

Report Type: Safety Compliance Check
File Analyzed: {file_name}
Analysis Time: {current_time}
PPE Compliance Status: All required PPE detected - Compliant

COMPLIANCE SUMMARY:
- No PPE violations detected
- All workers appear to be wearing required safety equipment
- Workplace meets safety compliance standards

RECOMMENDED ACTIONS:
- Continue maintaining current safety standards
- Regularly check PPE condition and fit
- Document compliance for safety records
- Remind workers to maintain PPE usage
- Schedule regular PPE safety training

This report was generated by the AI-Powered Safety Monitoring System
Report generated: {current_time}
                """
            
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"Safety Monitoring System <{email_user}>"
            msg['To'] = recipient
            
            # Create the text and HTML parts
            text_part = MIMEText(text_body, 'plain')
            html_part = MIMEText(html_body, 'html')
            
            # Add parts to message
            msg.attach(text_part)
            msg.attach(html_part)
            
            # Send email via Gmail SMTP
            try:
                print(f"Sending PPE alert email to {recipient}...")
                
                # Connect to Gmail SMTP server
                server = smtplib.SMTP('smtp.gmail.com', 587)
                server.starttls()  # Enable encryption
                server.login(email_user, email_pass)
                
                # Send email
                text = msg.as_string()
                server.sendmail(email_user, recipient, text)
                server.quit()
                
                email_type = 'PPE violation alert' if has_violations else 'PPE analysis report'
                print(f"SUCCESS: {email_type} sent successfully to {recipient}")
                
                return jsonify({
                    'success': True,
                    'message': f'{email_type} sent successfully to {recipient}',
                    'details': {
                        'recipient': recipient,
                        'subject': subject,
                        'report_type': 'violation_alert' if has_violations else 'analysis_report',
                        'violations_count': len(missing_items) if has_violations else 0,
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
            print(f"ERROR: PPE alert error: {str(e)}")
            return jsonify({
                'success': False,
                'error': f'Failed to send PPE alert: {str(e)}'
            }), 500

    # Optional: Add a test email endpoint
    @app.route('/api/test-email-config', methods=['GET'])
    def test_email_config():
        return jsonify({
            'success': True,
            'message': 'Email configuration test endpoint',
            'smtp_configured': False,  # Set to True when SMTP is configured
            'note': 'Configure SMTP settings in production for actual email sending'
        })