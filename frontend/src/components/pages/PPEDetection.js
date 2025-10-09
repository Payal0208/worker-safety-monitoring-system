import React, { useState } from 'react';

const PPEDetection = () => {
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [emailRecipient, setEmailRecipient] = useState('hdlukare@gmail.com');
  const [emailResult, setEmailResult] = useState(null);

  const showError = (message) => {
    setError(message);
  };

  const hideError = () => {
    setError('');
  };

  const showLoading = () => {
    setIsLoading(true);
    setResults(null);
    hideError();
  };

  const hideLoading = () => {
    setIsLoading(false);
  };

  // Send PPE email alert function
  const sendPPEEmailAlert = async (missingPPE, fileName) => {
    if (!emailEnabled) return { success: false, message: 'Email alerts disabled' };

    try {
      const emailData = {
        recipient: emailRecipient,
        alertLevel: 'warning',
        timestamp: new Date().toISOString(),
        fileName,
        missingPPE,
        type: 'ppe_violation'
      };

      const response = await fetch('http://localhost:3000/api/send-ppe-alert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData)
      });

      const result = await response.json();
      
      if (result.success) {
        return { 
          success: true, 
          message: `PPE violation alert sent successfully to ${emailRecipient}` 
        };
      } else {
        throw new Error(result.error || 'Failed to send email');
      }
    } catch (error) {
      return { 
        success: false, 
        message: `Failed to send email: ${error.message}` 
      };
    }
  };

  // Send Mock PPE Email with Sample Data
  const sendMockPPEEmail = async () => {
    if (!emailEnabled || !emailRecipient) {
      showError('Please enable email alerts and set recipient email first');
      return;
    }

    setIsLoading(true);
    hideError();

    try {
      // Create mock PPE violation data
      const mockMissingPPE = [
        {
          item: 'hard_hat',
          severity: 'critical',
          location: 'Construction Zone A',
          timestamp: '10.5s'
        },
        {
          item: 'safety_vest',
          severity: 'high',
          location: 'Loading Dock Area',
          timestamp: '15.2s'
        },
        {
          item: 'safety_goggles',
          severity: 'medium',
          location: 'Chemical Storage Area',
          timestamp: '22.1s'
        }
      ];

      const emailResponse = await sendPPEEmailAlert(mockMissingPPE, 'Mock_PPE_Analysis_Test.mp4');
      setEmailResult({
        ...emailResponse,
        message: emailResponse.message + ' (Test email with mock PPE data)'
      });

      console.log('Mock PPE email sent successfully');
    } catch (error) {
      console.error('❌ Mock PPE email failed:', error);
      setEmailResult({
        success: false,
        message: `Failed to send test email: ${error.message}`
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Video Analysis Functions
  const analyzeFrames = async () => {
    const fileInput = document.getElementById('videoFile');
    const file = fileInput.files[0];
    
    if (!file) {
      showError('Please select a video file first');
      return;
    }

    showLoading();
    
    const formData = new FormData();
    formData.append('video', file);

    try {
      const response = await fetch('http://localhost:3000/api/analyze-frames', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResults({ type: 'frames', data });
      } else {
        showError('Error: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      showError('Error: ' + error.message);
    } finally {
      hideLoading();
    }
  };

  const analyzeAbsentOnly = async () => {
    const fileInput = document.getElementById('videoFile');
    const file = fileInput.files[0];
    
    if (!file) {
      showError('Please select a video file first');
      return;
    }

    showLoading();
    
    const formData = new FormData();
    formData.append('video', file);

    try {
      const response = await fetch('http://localhost:3000/api/analyze-absent', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResults({ type: 'absent', data });
      } else {
        showError('Error: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      showError('Error: ' + error.message);
    } finally {
      hideLoading();
    }
  };

  // Image Analysis Function
  const analyzeImages = async () => {
    const fileInput = document.getElementById('imageFiles');
    const files = fileInput.files;
    
    if (!files.length) {
      showError('Please select at least one image');
      return;
    }

    showLoading();
    
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('images', files[i]);
    }

    try {
      const response = await fetch('http://localhost:3000/api/analyze-images', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResults({ type: 'images', data });
      } else {
        showError('Error: ' + (data.error || 'Unknown error'));
      }
    } catch (error) {
      showError('Error: ' + error.message);
    } finally {
      hideLoading();
    }
  };

  const renderFrameResults = (data) => {
    return (
      <div>
        <div style={styles.summary}>
          <h3>Video Analysis Summary</h3>
          <p>Processed {data.total_frames_processed} frames</p>
          <p>Missing PPE types detected: {data.all_missing_ppe?.join(', ') || 'None'}</p>
          <p>Detected items: {data.all_detected_items?.join(', ') || 'None'}</p>
        </div>
        <div style={styles.frameContainer}>
          {data.frames?.map((frame, index) => (
            <div key={index} style={styles.frame}>
              <h4>Frame at {frame.timestamp}s</h4>
              <img 
                src={`data:image/jpeg;base64,${frame.frame}`} 
                alt={`Frame at ${frame.timestamp}s`}
                style={styles.frameImage}
              />
              <div style={styles.frameInfo}>
                <div style={styles.detected}>
                  <strong>Detected:</strong> {frame.detected_classes?.join(', ') || 'None'}
                </div>
                <div style={styles.missing}>
                  <strong>Missing:</strong> {frame.missing_ppe?.join(', ') || 'None'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderAbsentOnlyResults = (data) => {
    return (
      <div style={styles.summary}>
        <h3>Missing PPE Summary</h3>
        <p>{data.summary}</p>
        {data.all_missing_ppe?.length > 0 ? (
          <div>
            <h4>Missing PPE Items:</h4>
            <ul>
              {data.all_missing_ppe.map(item => (
                <li key={item}>
                  <strong>{item}</strong>: Detected in {data.missing_counts?.[item] || 0} frames
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>No missing PPE items detected in the entire video.</p>
        )}
        {data.all_detected_items?.length > 0 && (
          <div>
            <h4>Detected Items:</h4>
            <ul>
              {data.all_detected_items.map(item => (
                <li key={item}>
                  <strong>{item}</strong>: Detected in {data.detected_counts?.[item] || 0} frames
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  const renderImageResults = (data) => {
    return (
      <div>
        <div style={styles.summary}>
          <h3>Image Analysis Summary</h3>
          <p>Processed {data.total_images_processed} images</p>
          <p>Missing PPE types detected: {data.all_missing_ppe?.join(', ') || 'None'}</p>
          <p>Detected items: {data.all_detected_items?.join(', ') || 'None'}</p>
        </div>
        <div style={styles.frameContainer}>
          {data.images?.map((image, index) => (
            <div key={index} style={styles.frame}>
              <h4>Image {index + 1}</h4>
              <img 
                src={`data:image/jpeg;base64,${image.frame}`} 
                alt={`Processed Image ${index + 1}`}
                style={styles.frameImage}
              />
              <div style={styles.frameInfo}>
                <div style={styles.detected}>
                  <strong>Detected:</strong> {image.detected_classes?.join(', ') || 'None'}
                </div>
                <div style={styles.missing}>
                  <strong>Missing:</strong> {image.missing_ppe?.join(', ') || 'None'}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      fontFamily: 'Arial, sans-serif'
    },
    title: {
      textAlign: 'center',
      color: '#333',
      marginBottom: '30px'
    },
    uploadSection: {
      textAlign: 'center',
      marginBottom: '30px',
      padding: '20px',
      border: '2px dashed #ddd',
      borderRadius: '8px'
    },
    configSection: {
      backgroundColor: '#f8f9fa',
      padding: '20px',
      borderRadius: '8px',
      marginBottom: '30px'
    },
    sectionTitle: {
      color: '#495057',
      borderBottom: '2px solid #dee2e6',
      paddingBottom: '10px',
      marginBottom: '20px'
    },
    fileInput: {
      margin: '15px 0',
      padding: '10px',
      border: '1px solid #ced4da',
      borderRadius: '4px',
      width: '80%',
      maxWidth: '400px'
    },
    input: {
      margin: '10px',
      padding: '8px',
      border: '1px solid #ced4da',
      borderRadius: '4px',
      width: '200px'
    },
    btn: {
      backgroundColor: '#007bff',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '4px',
      cursor: 'pointer',
      margin: '10px',
      fontSize: '16px'
    },
    btnSecondary: {
      backgroundColor: '#6c757d',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '4px',
      cursor: 'pointer',
      margin: '10px',
      fontSize: '16px'
    },
    btnSuccess: {
      backgroundColor: '#28a745',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '4px',
      cursor: 'pointer',
      margin: '10px',
      fontSize: '16px'
    },
    loading: {
      textAlign: 'center',
      padding: '20px'
    },
    error: {
      color: '#dc3545',
      backgroundColor: '#ffe6e6',
      padding: '15px',
      borderRadius: '4px',
      margin: '10px 0'
    },
    success: {
      color: '#28a745',
      backgroundColor: '#e6ffe6',
      padding: '15px',
      borderRadius: '4px',
      margin: '10px 0'
    },
    results: {
      marginTop: '30px'
    },
    summary: {
      backgroundColor: '#e9ecef',
      padding: '20px',
      borderRadius: '8px',
      marginTop: '20px'
    },
    frameContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
      gap: '20px',
      marginBottom: '30px'
    },
    frame: {
      border: '1px solid #ddd',
      borderRadius: '8px',
      padding: '15px',
      backgroundColor: '#f9f9f9'
    },
    frameImage: {
      width: '100%',
      height: 'auto',
      borderRadius: '4px',
      marginBottom: '10px'
    },
    frameInfo: {
      padding: '10px'
    },
    detected: {
      color: '#28a745',
      backgroundColor: '#e6ffe6',
      padding: '8px',
      borderRadius: '4px'
    },
    missing: {
      color: '#dc3545',
      fontWeight: 'bold',
      backgroundColor: '#ffe6e6',
      padding: '8px',
      borderRadius: '4px',
      marginTop: '10px'
    }
  };

  return (
    <div style={{ margin: '0', padding: '20px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <div style={styles.container}>
        <h1 style={styles.title}>PPE Detection System</h1>
        
        {/* Video Analysis Section */}
        <div style={styles.uploadSection}>
          <h2 style={styles.sectionTitle}>Video Analysis</h2>
          <input type="file" id="videoFile" accept="video/*" style={styles.fileInput} />
          <br />
          <button style={styles.btn} onClick={analyzeFrames}>Analyze with Frames</button>
          <button style={styles.btnSecondary} onClick={analyzeAbsentOnly}>Analyze Absent Items Only</button>
        </div>

        {/* Image Analysis Section */}
        <div style={styles.uploadSection}>
          <h2 style={styles.sectionTitle}>Image Analysis</h2>
          <input type="file" id="imageFiles" accept="image/*" multiple style={styles.fileInput} />
          <br />
          <button style={styles.btnSuccess} onClick={analyzeImages}>Analyze Images</button>
        </div>

        {/* Configuration Section */}
        <div style={styles.configSection}>
          <h2 style={styles.sectionTitle}>Email Alert Configuration</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '20px' }}>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={emailEnabled}
                  onChange={(e) => setEmailEnabled(e.target.checked)}
                  style={{ marginRight: '8px' }}
                />
                Enable PPE Email Alerts
              </label>
            </div>
            {emailEnabled && (
              <div>
                <label>Email Recipient: </label>
                <input
                  type="email"
                  value={emailRecipient}
                  onChange={(e) => setEmailRecipient(e.target.value)}
                  style={styles.input}
                />
              </div>
            )}
          </div>
          
          {/* Email Testing Section */}
          {emailEnabled && (
            <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e8f4fd', borderRadius: '8px' }}>
              <h3 style={styles.sectionTitle}>Email Testing</h3>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button 
                  style={{...styles.btn, backgroundColor: '#6f42c1'}} 
                  onClick={sendMockPPEEmail}
                  disabled={isLoading}
                >
                  📧 Send Test Email (Mock PPE Data)  
                </button>
                <span style={{ fontSize: '14px', color: '#6c757d' }}>
                  Sends a real email with sample PPE violation data for testing
                </span>
              </div>
            </div>
          )}
        </div>

        {isLoading && (
          <div style={styles.loading}>
            <h3>Processing... Please wait</h3>
            <div>This may take a few moments depending on file size</div>
          </div>
        )}

        {error && (
          <div style={styles.error}>
            {error}
          </div>
        )}

        {emailResult && (
          <div style={emailResult.success ? styles.success : styles.error}>
            <strong>Email Alert:</strong> {emailResult.message}
            <button 
              onClick={() => setEmailResult(null)} 
              style={{ 
                float: 'right', 
                background: 'none', 
                border: 'none', 
                fontSize: '16px', 
                cursor: 'pointer' 
              }}
            >
              ×
            </button>
          </div>
        )}

        {results && (
          <div style={styles.results}>
            <h2>Analysis Results</h2>
            {results.type === 'frames' && renderFrameResults(results.data)}
            {results.type === 'absent' && renderAbsentOnlyResults(results.data)}
            {results.type === 'images' && renderImageResults(results.data)}
          </div>
        )}
      </div>
    </div>
  );
};

export default PPEDetection;
