import React, { useState, useEffect, useRef } from 'react';

const PPEDetection = () => {
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [emailRecipient, setEmailRecipient] = useState('hdlukare@gmail.com');
  const [emailResult, setEmailResult] = useState(null);
  
  // Tab Management
  const [activeTab, setActiveTab] = useState('video');
  
  // IP Camera State
  const [cameraIP, setCameraIP] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [captureInterval, setCaptureInterval] = useState(null);
  const [liveResults, setLiveResults] = useState([]);
  const [savedFrames, setSavedFrames] = useState([]);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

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

      const response = await fetch('http://localhost:5001/api/send-ppe-alert', {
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

  // Send Real PPE Alert with Analysis Data
  const sendRealPPEAlert = async (analysisData, fileName) => {
    if (!emailEnabled || !emailRecipient) {
      console.log('Email alerts disabled or no recipient set');
      return;
    }

    try {
      // Build real PPE violation data from analysis results
      const realMissingPPE = [];
      
      // Map analysis data to email format - handle both single analysis and live results
      let missingPPEData = analysisData.all_missing_ppe || [];
      
      // For live camera results, aggregate from multiple captures
      if (activeTab === 'camera' && liveResults.length > 0) {
        const allMissing = new Set();
        liveResults.forEach(result => {
          if (result.all_missing_ppe) {
            result.all_missing_ppe.forEach(item => allMissing.add(item));
          }
        });
        missingPPEData = Array.from(allMissing);
      }
      
      if (missingPPEData.length > 0) {
        missingPPEData.forEach((item, index) => {
          realMissingPPE.push({
            item: item,
            severity: 'high',
            location: activeTab === 'camera' ? 'Live Camera Feed' : 'Analysis Area',
            timestamp: activeTab === 'camera' ? `Live Feed ${index + 1}` : `Frame ${index + 1}`
          });
        });
      }

      // Always send email - either violations or analysis report
      const emailResponse = await sendPPEEmailAlert(realMissingPPE, fileName);
      setEmailResult({
        ...emailResponse,
        message: emailResponse.message + (realMissingPPE.length > 0 ? ' (PPE violations detected)' : ' (Analysis report - No violations)')
      });
      console.log(realMissingPPE.length > 0 ? 'PPE violation alert sent successfully' : 'Analysis report sent successfully');
    } catch (error) {
      console.error('Real PPE email failed:', error);
      setEmailResult({
        success: false,
        message: `Failed to send real PPE alert: ${error.message}`
      });
    }
  };

  // IP Camera Functions
  const startCameraStream = async () => {
    if (!cameraIP.trim()) {
      showError('Please enter a valid camera IP address');
      return;
    }

    setIsStreaming(true);
    setLiveResults([]);
    hideError();

    try {
      // Test camera connection first
      const testResponse = await fetch('http://localhost:5001/api/camera/start-stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cameraIP: cameraIP.trim() })
      });

      const testResult = await testResponse.json();

      if (!testResult.success) {
        showError(testResult.error || 'Failed to connect to camera');
        setIsStreaming(false);
        return;
      }

      // Start continuous frame analysis every 5 seconds
      const interval = setInterval(async () => {
        await captureAndAnalyzeFrame();
      }, 5000);

      setCaptureInterval(interval);

      // Capture first frame immediately
      await captureAndAnalyzeFrame();

    } catch (error) {
      showError(`Failed to start camera stream: ${error.message}`);
      setIsStreaming(false);
    }
  };

  const stopCameraStream = async () => {
    if (captureInterval) {
      clearInterval(captureInterval);
      setCaptureInterval(null);
    }
    
    // Clean up backend camera connection
    try {
      await fetch('http://localhost:5001/api/camera/stop-stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cameraIP: cameraIP.trim() })
      });
    } catch (error) {
      console.error('Failed to cleanup camera connection:', error);
    }
    
    setIsStreaming(false);
  };

  const validateCamera = async () => {
    if (!cameraIP.trim()) {
      showError('Please enter a camera IP address first');
      return;
    }

    try {
      showLoading();
      const response = await fetch('http://localhost:5001/api/camera/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cameraIP: cameraIP.trim() })
      });

      const data = await response.json();

      if (data.success) {
        showError(`✅ Camera connection successful! Ready to start streaming from ${cameraIP}`);
      } else {
        let errorMsg = `❌ ${data.error}`;
        if (data.suggestions && data.suggestions.length > 0) {
          errorMsg += '\n\nTry these formats:\n' + data.suggestions.slice(0, 3).join('\n');
        }
        showError(errorMsg);
      }
    } catch (error) {
      showError(`Connection test failed: ${error.message}`);
    } finally {
      hideLoading();
    }
  };

  const loadSavedFrames = async () => {
    try {
      showLoading();
      const response = await fetch('http://localhost:5001/api/camera/analyzed-frames');
      const data = await response.json();
      
      if (data.success) {
        setSavedFrames(data.frames);
        console.log('Saved analyzed frames loaded:', data.frames.length);
        showError(`Loaded ${data.frames.length} saved frames from local storage`);
      } else {
        console.warn('No saved frames found');
        showError('No saved frames found in local storage');
        setSavedFrames([]);
      }
    } catch (error) {
      console.error('Failed to load saved frames:', error);
      showError('Failed to load saved frames from backend');
      setSavedFrames([]);
    } finally {
      hideLoading();
    }
  };

  const captureAndAnalyzeFrame = async () => {
    try {
      // Use backend camera capture endpoint
      const response = await fetch('http://localhost:5001/api/camera/capture-frame', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ cameraIP: cameraIP.trim() })
      });

      const data = await response.json();

      if (data.success) {
        // Add frame number and display timestamp
        const timestampedResult = {
          ...data,
          timestamp: new Date().toLocaleTimeString(),
          frameNumber: liveResults.length + 1,
          displayTimestamp: data.timestamp,
          savedPath: data.saved_path,
          filename: data.filename
        };
        
        setLiveResults(prev => {
          const newResults = [...prev, timestampedResult];
          // Keep only last 20 results to show more captured frames
          return newResults.slice(-20);
        });

        // Auto-send email if violations detected and email enabled
        if (emailEnabled && data.all_missing_ppe && data.all_missing_ppe.length > 0) {
          await sendRealPPEAlert(data, data.filename || `camera_${cameraIP}_${Date.now()}.jpg`);
        }
        
        console.log(`Frame captured and saved as: ${data.filename}`);
      } else {
        console.error('Frame capture failed:', data.error);
        // If camera connection fails, stop streaming
        if (data.error.includes('Cannot connect to camera') || data.error.includes('camera disconnected')) {
          stopCameraStream();
          showError('Lost connection to camera. Please check camera availability and network connection.');
        } else {
          showError(`Frame capture failed: ${data.error}`);
        }
      }
    } catch (error) {
      console.error('Frame capture failed:', error);
    }
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (captureInterval) {
        clearInterval(captureInterval);
      }
    };
  }, [captureInterval]);

  // Send Mock PPE Email with Sample Data (for testing only)
  const sendMockPPEEmail = async () => {
    // Check if we have real analysis results first
    if (results && results.data && results.data.all_missing_ppe && results.data.all_missing_ppe.length > 0) {
      showError('Real analysis data is available! Please use "Send Real Alert" instead of mock data.');
      return;
    }

    if (!emailEnabled || !emailRecipient) {
      showError('Please enable email alerts and set recipient email first');
      return;
    }

    // Show message to upload video instead of sending mock data
    showError('Please upload a video or put camera IP address to get real PPE analysis data before sending alerts');
    return;

    // Old mock code commented out - should not be used when real data is available
    /*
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
        }
      ];

      const emailResponse = await sendPPEEmailAlert(mockMissingPPE, 'Mock_PPE_Analysis_Test.mp4');
      setEmailResult({
        ...emailResponse,
        message: emailResponse.message + ' (Test email with mock PPE data)'
      });

      console.log('Mock PPE email sent successfully');
    } catch (error) {
      console.error('Mock PPE email failed:', error);
      setEmailResult({
        success: false,
        message: `Failed to send test email: ${error.message}`
      });
    } finally {
      setIsLoading(false);
    }
    */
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
      const response = await fetch('http://localhost:5001/api/analyze-frames', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResults({ type: 'frames', data });
        
        // Auto-send email if PPE violations are detected and email is enabled
        if (emailEnabled && data.all_missing_ppe && data.all_missing_ppe.length > 0) {
          await sendRealPPEAlert(data, file.name);
        }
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
      const response = await fetch('http://localhost:5001/api/analyze-absent', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setResults({ type: 'absent', data });
        
        // Auto-send email if PPE violations are detected and email is enabled
        if (emailEnabled && data.all_missing_ppe && data.all_missing_ppe.length > 0) {
          await sendRealPPEAlert(data, file.name);
        }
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
      const response = await fetch('http://localhost:5001/api/analyze-images', {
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
          {data.all_missing_ppe?.length > 0 && (
            <p>Missing PPE types detected: {data.all_missing_ppe.join(', ')}</p>
          )}
          {data.all_detected_items?.length > 0 && (
            <p>Detected items: {data.all_detected_items.join(', ')}</p>
          )}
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
                {frame.detected_classes?.length > 0 && (
                  <div style={styles.detected}>
                    <strong>Detected:</strong> {frame.detected_classes.join(', ')}
                  </div>
                )}
                {frame.missing_ppe?.length > 0 && (
                  <div style={styles.missing}>
                    <strong>Missing PPE:</strong> {frame.missing_ppe.join(', ')}
                  </div>
                )}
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
          {data.all_missing_ppe?.length > 0 && (
            <p>Missing PPE types detected: {data.all_missing_ppe.join(', ')}</p>
          )}
          {data.all_detected_items?.length > 0 && (
            <p>Detected items: {data.all_detected_items.join(', ')}</p>
          )}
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
                {image.detected_classes?.length > 0 && (
                  <div style={styles.detected}>
                    <strong>Detected:</strong> {image.detected_classes.join(', ')}
                  </div>
                )}
                {image.missing_ppe?.length > 0 && (
                  <div style={styles.missing}>
                    <strong>Missing:</strong> {image.missing_ppe.join(', ')}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const styles = {
    // Page Layout
    pageContainer: {
      margin: '0',
      padding: '20px',
      backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh',
      fontFamily: '"Segoe UI", Tahoma, Geneva, Verdana, sans-serif'
    },
    container: {
      maxWidth: '1400px',
      margin: '0 auto',
      backgroundColor: 'white',
      borderRadius: '20px',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden'
    },
    
    // Header Styles
    header: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '40px 30px',
      textAlign: 'center'
    },
    title: {
      fontSize: '2.5rem',
      fontWeight: '700',
      margin: '0',
      textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
    },
    subtitle: {
      fontSize: '1.1rem',
      margin: '10px 0 0 0',
      opacity: '0.9',
      fontWeight: '300'
    },
    
    // Tab System
    tabContainer: {
      padding: '30px'
    },
    tabNav: {
      display: 'flex',
      backgroundColor: '#f8f9fa',
      borderRadius: '15px',
      padding: '8px',
      marginBottom: '30px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.07)'
    },
    tab: {
      flex: '1',
      padding: '15px 20px',
      border: 'none',
      backgroundColor: 'transparent',
      color: '#6c757d',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      borderRadius: '10px',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    },
    activeTab: {
      backgroundColor: '#667eea',
      color: 'white',
      boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
    },
    tabContent: {
      minHeight: '400px'
    },
    tabPanel: {
      animation: 'fadeIn 0.3s ease-in'
    },
    
    // Panel Styles  
    panelHeader: {
      textAlign: 'center',
      marginBottom: '30px'
    },
    panelTitle: {
      fontSize: '1.8rem',
      color: '#2c3e50',
      margin: '0 0 10px 0',
      fontWeight: '600'
    },
    panelDesc: {
      color: '#6c757d',
      fontSize: '1rem',
      margin: '0'
    },
    
    // Upload Areas
    uploadArea: {
      display: 'flex',
      flexDirection: 'column',
      gap: '25px'
    },
    fileDropZone: {
      position: 'relative',
      border: '3px dashed #dee2e6',
      borderRadius: '15px',
      padding: '40px',
      textAlign: 'center',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
      ':hover': {
        borderColor: '#667eea',
        backgroundColor: '#f8f9ff'
      }
    },
    fileInput: {
      position: 'absolute',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      opacity: '0',
      cursor: 'pointer'
    },
    dropZoneContent: {
      pointerEvents: 'none'
    },
    uploadIcon: {
      fontSize: '3rem',
      display: 'block',
      marginBottom: '15px'
    },
    uploadText: {
      fontSize: '1.2rem',
      color: '#2c3e50',
      margin: '0 0 8px 0',
      fontWeight: '600'
    },
    uploadHint: {
      color: '#6c757d',
      fontSize: '0.9rem',
      margin: '0'
    },
    
    // Action Buttons
    actionButtons: {
      display: 'flex',
      gap: '15px',
      justifyContent: 'center',
      flexWrap: 'wrap'
    },
    primaryBtn: {
      backgroundColor: '#667eea',
      color: 'white',
      border: 'none',
      padding: '15px 30px',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
      ':hover': {
        backgroundColor: '#5a67d8',
        transform: 'translateY(-2px)'
      }
    },
    secondaryBtn: {
      backgroundColor: '#e74c3c',
      color: 'white',
      border: 'none',
      padding: '15px 30px',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 12px rgba(231, 76, 60, 0.3)'
    },
    successBtn: {
      backgroundColor: '#27ae60',
      color: 'white',
      border: 'none',
      padding: '15px 30px',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)'
    },
    
    // Camera Styles
    cameraArea: {
      display: 'flex',
      flexDirection: 'column',
      gap: '25px'
    },
    cameraControls: {
      display: 'flex',
      gap: '20px',
      alignItems: 'end',
      flexWrap: 'wrap'
    },
    ipInputGroup: {
      flex: '1',
      minWidth: '300px'
    },
    ipLabel: {
      display: 'block',
      color: '#2c3e50',
      fontSize: '14px',
      fontWeight: '600',
      marginBottom: '8px'
    },
    ipInput: {
      width: '100%',
      padding: '12px 16px',
      border: '2px solid #dee2e6',
      borderRadius: '8px',
      fontSize: '16px',
      transition: 'border-color 0.3s ease'
    },
    streamButtons: {
      display: 'flex',
      gap: '10px'
    },
    startBtn: {
      backgroundColor: '#27ae60',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    stopBtn: {
      backgroundColor: '#e74c3c',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    
    // Live Video Styles
    liveVideoContainer: {
      backgroundColor: '#f8f9fa',
      borderRadius: '15px',
      padding: '20px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
    },
    videoWrapper: {
      position: 'relative',
      borderRadius: '10px',
      overflow: 'hidden',
      backgroundColor: '#000'
    },
    liveVideo: {
      width: '100%',
      height: 'auto',
      maxHeight: '400px',
      objectFit: 'contain'
    },
    loadingFrame: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '300px',
      backgroundColor: '#f8f9fa',
      borderRadius: '10px',
      border: '2px dashed #dee2e6'
    },
    loadingText: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#495057',
      marginBottom: '5px'
    },
    loadingSubtext: {
      fontSize: '14px',
      color: '#6c757d'
    },
    hiddenCanvas: {
      display: 'none'
    },
    liveIndicator: {
      position: 'absolute',
      top: '15px',
      left: '15px',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      color: 'white',
      padding: '8px 12px',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600'
    },
    liveText: {
      marginRight: '10px'
    },
    captureInfo: {
      fontSize: '12px',
      opacity: '0.8'
    },
    
    // Live Results
    liveResultsContainer: {
      marginTop: '25px',
      backgroundColor: 'white',
      borderRadius: '15px',
      padding: '20px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
    },
    liveResultsTitle: {
      color: '#2c3e50',
      fontSize: '1.4rem',
      marginBottom: '15px',
      fontWeight: '600'
    },
    liveResultsList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      maxHeight: '300px',
      overflowY: 'auto'
    },
    liveResultItem: {
      backgroundColor: '#f8f9fa',
      borderRadius: '10px',
      padding: '15px',
      border: '1px solid #e9ecef'
    },
    resultHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '8px'
    },
    resultTime: {
      color: '#667eea',
      fontWeight: '600',
      fontSize: '14px'
    },
    resultFrame: {
      color: '#6c757d',
      fontSize: '14px'
    },
    resultContent: {
      display: 'flex',
      gap: '10px',
      marginBottom: '5px',
      fontSize: '14px'
    },
    resultLabel: {
      fontWeight: '600',
      color: '#2c3e50',
      minWidth: '90px'
    },
    resultValue: {
      color: '#495057'
    },
    
    // Email Configuration
    emailConfigSection: {
      backgroundColor: '#f8f9fa',
      borderRadius: '15px',
      padding: '25px',
      margin: '30px 0',
      border: '1px solid #e9ecef'
    },
    emailHeader: {
      marginBottom: '20px'
    },
    emailTitle: {
      color: '#2c3e50',
      fontSize: '1.3rem',
      margin: '0',
      fontWeight: '600'
    },
    emailControls: {
      display: 'flex',
      gap: '20px',
      alignItems: 'center',
      flexWrap: 'wrap'
    },
    emailToggle: {
      display: 'flex',
      alignItems: 'center'
    },
    toggleLabel: {
      display: 'flex',
      alignItems: 'center',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '500'
    },
    checkbox: {
      marginRight: '10px',
      transform: 'scale(1.2)'
    },
    toggleText: {
      color: '#2c3e50'
    },
    emailInputGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    emailLabel: {
      color: '#2c3e50',
      fontWeight: '600',
      fontSize: '14px'
    },
    emailInput: {
      padding: '10px 14px',
      border: '2px solid #dee2e6',
      borderRadius: '8px',
      fontSize: '14px',
      minWidth: '250px'
    },
    
    // Original styles for backward compatibility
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
    },
    
    // Camera Display Styles
    loadingFrame: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '300px',
      backgroundColor: '#f8f9fa',
      borderRadius: '10px',
      color: '#6c757d'
    },
    loadingText: {
      fontSize: '1.2rem',
      fontWeight: '600',
      marginBottom: '8px'
    },
    loadingSubtext: {
      fontSize: '0.9rem'
    },
    cameraInfo: {
      position: 'absolute',
      bottom: '15px',
      right: '15px',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      color: 'white',
      padding: '8px 12px',
      borderRadius: '6px',
      fontSize: '12px',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    },
    cameraIP: {
      fontWeight: '600'
    },
    frameCount: {
      opacity: '0.8',
      color: '#4CAF50',
      fontSize: '14px',
      fontWeight: 'bold',
      marginRight: '15px'
    },
    frameInfo: {
      color: '#666',
      fontSize: '12px',
      fontStyle: 'italic'
    },

    // Analyzed Frames Grid (for camera tab)
    analyzedFramesSection: {
      marginTop: '30px',
      backgroundColor: 'white',
      borderRadius: '15px',
      padding: '25px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
    },
    framesGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '20px',
      marginTop: '20px'
    },
    frameCard: {
      backgroundColor: '#f8f9fa',
      borderRadius: '12px',
      padding: '15px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
      transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      cursor: 'pointer'
    },
    frameImage: {
      width: '100%',
      height: '180px',
      objectFit: 'cover',
      borderRadius: '8px',
      backgroundColor: '#e9ecef'
    },
    frameHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '8px',
      paddingTop: '10px'
    },
    frameNumber: {
      fontWeight: '600',
      color: '#495057',
      fontSize: '14px'
    },
    frameTime: {
      fontSize: '12px',
      color: '#6c757d'
    },
    frameCardInfo: {
      padding: '10px',
      borderTop: '1px solid #e0e0e0'
    },
    savedInfo: {
      marginTop: '8px',
      padding: '4px 8px',
      backgroundColor: '#e8f5e8',
      borderRadius: '4px',
      color: '#2e7d32',
      fontSize: '11px',
      textAlign: 'center'
    },
    loadFramesBtn: {
      padding: '8px 16px',
      backgroundColor: '#6c757d',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      marginLeft: '10px',
      transition: 'all 0.2s ease'
    },
    sectionDesc: {
      color: '#666',
      fontSize: '14px',
      marginBottom: '15px',
      fontStyle: 'italic'
    },
    validateBtn: {
      padding: '10px 20px',
      backgroundColor: '#17a2b8',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      marginRight: '10px',
      transition: 'all 0.2s ease'
    },
    cameraHelp: {
      marginTop: '8px',
      padding: '10px',
      backgroundColor: '#f8f9fa',
      borderRadius: '4px',
      border: '1px solid #e9ecef'
    },
    helpText: {
      color: '#6c757d',
      fontSize: '12px',
      lineHeight: '1.4'
    }
  };

  return (
    <div style={styles.pageContainer}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>PPE Detection System</h1>
          <p style={styles.subtitle}>AI-Powered Personal Protective Equipment Analysis</p>
        </div>

        {/* Tab Navigation */}
        <div style={styles.tabContainer}>
          <div style={styles.tabNav}>
            <button
              style={activeTab === 'video' ? {...styles.tab, ...styles.activeTab} : styles.tab}
              onClick={() => setActiveTab('video')}
            >
              Video Analysis
            </button>
            <button
              style={activeTab === 'image' ? {...styles.tab, ...styles.activeTab} : styles.tab}
              onClick={() => setActiveTab('image')}
            >
              Image Analysis  
            </button>
            <button
              style={activeTab === 'camera' ? {...styles.tab, ...styles.activeTab} : styles.tab}
              onClick={() => setActiveTab('camera')}
            >
              IP Camera Live
            </button>
          </div>

          {/* Tab Content */}
          <div style={styles.tabContent}>
            {/* Video Analysis Tab */}
            {activeTab === 'video' && (
              <div style={styles.tabPanel}>
                <div style={styles.panelHeader}>
                  <h2 style={styles.panelTitle}>Video Analysis</h2>
                  <p style={styles.panelDesc}>Upload video files to analyze PPE compliance frame by frame</p>
                </div>
                
                <div style={styles.uploadArea}>
                  <div style={styles.fileDropZone}>
                    <input type="file" id="videoFile" accept="video/*" style={styles.fileInput} />
                    <div style={styles.dropZoneContent}>
                      <span style={styles.uploadIcon}>📁</span>
                      <p style={styles.uploadText}>Choose video file or drag and drop</p>
                      <p style={styles.uploadHint}>Supports MP4, AVI, MOV formats</p>
                    </div>
                  </div>
                  
                  <div style={styles.actionButtons}>
                    <button style={styles.primaryBtn} onClick={analyzeFrames}>
                      Analyze with Frames
                    </button>
                    <button style={styles.secondaryBtn} onClick={analyzeAbsentOnly}>
                      Analyze Missing Items Only
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Image Analysis Tab */}
            {activeTab === 'image' && (
              <div style={styles.tabPanel}>
                <div style={styles.panelHeader}>
                  <h2 style={styles.panelTitle}>Image Analysis</h2>
                  <p style={styles.panelDesc}>Upload multiple images for batch PPE detection analysis</p>
                </div>
                
                <div style={styles.uploadArea}>
                  <div style={styles.fileDropZone}>
                    <input type="file" id="imageFiles" accept="image/*" multiple style={styles.fileInput} />
                    <div style={styles.dropZoneContent}>
                      <span style={styles.uploadIcon}>[IMG]</span>
                      <p style={styles.uploadText}>Choose images or drag and drop</p>
                      <p style={styles.uploadHint}>Supports JPG, PNG, JPEG formats • Multiple files allowed</p>
                    </div>
                  </div>
                  
                  <div style={styles.actionButtons}>
                    <button style={styles.successBtn} onClick={analyzeImages}>
                      Analyze Images
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* IP Camera Analysis Tab */}
            {activeTab === 'camera' && (
              <div style={styles.tabPanel}>
                <div style={styles.panelHeader}>
                  <h2 style={styles.panelTitle}>IP Camera Live Analysis</h2>
                  <p style={styles.panelDesc}>Connect to IP camera for real-time PPE monitoring (captures frame every 5 seconds)</p>
                </div>
                
                <div style={styles.cameraArea}>
                  <div style={styles.cameraControls}>
                    <div style={styles.ipInputGroup}>
                      <label style={styles.ipLabel}>Camera IP Address:</label>
                      <input
                        type="text"
                        value={cameraIP}
                        onChange={(e) => setCameraIP(e.target.value)}
                        placeholder="e.g., 192.168.1.100:8080/video"
                        style={styles.ipInput}
                        disabled={isStreaming}
                      />
                      <div style={styles.cameraHelp}>
                        <small style={styles.helpText}>
                          <strong>Common formats:</strong><br/>
                          • IP Webcam app: 192.168.1.100:8080/video<br/>
                          • DroidCam: 192.168.1.100:4747/video<br/>
                          • RTSP camera: rtsp://192.168.1.100:554/stream
                        </small>
                      </div>
                    </div>
                    
                    <div style={styles.streamButtons}>
                      {!isStreaming ? (
                        <>
                          <button 
                            style={styles.validateBtn} 
                            onClick={validateCamera}
                            disabled={!cameraIP.trim()}
                            title="Test camera connection before starting stream"
                          >
                            🔍 Test Connection
                          </button>
                          <button style={styles.startBtn} onClick={startCameraStream}>
                            Start Live Stream
                          </button>
                        </>
                      ) : (
                        <button style={styles.stopBtn} onClick={stopCameraStream}>
                          Stop Stream
                        </button>
                      )}
                      
                      <button 
                        style={styles.loadFramesBtn} 
                        onClick={loadSavedFrames}
                        title="Load previously captured and analyzed frames from local storage"
                      >
                        📁 Load Saved Frames
                      </button>
                    </div>
                  </div>

                  {isStreaming && (
                    <>
                      {/* Live Stream Feed */}
                      <div style={styles.liveVideoContainer}>
                        <div style={styles.videoWrapper}>
                          {liveResults.length > 0 && liveResults[liveResults.length - 1].frame ? (
                            <img
                              src={`http://localhost:5001/api/camera/live-feed/${encodeURIComponent(cameraIP)}`}
                              alt="Live Camera Feed"
                              style={styles.liveVideo}
                              onError={(e) => {
                                // Fallback to latest analyzed frame if live feed fails
                                e.target.src = `data:image/jpeg;base64,${liveResults[liveResults.length - 1].frame}`;
                              }}
                            />
                          ) : (
                            <div style={styles.loadingFrame}>
                              <div style={styles.loadingText}>Connecting to camera...</div>
                              <div style={styles.loadingSubtext}>Establishing live feed from {cameraIP}</div>
                            </div>
                          )}
                          <div style={styles.liveIndicator}>
                            <span style={styles.liveText}>● LIVE</span>
                            <span style={styles.captureInfo}>Auto-analyzing every 5 seconds</span>
                          </div>
                          <div style={styles.cameraInfo}>
                            <span style={styles.cameraIP}>Camera: {cameraIP}</span>
                            <span style={styles.frameCount}>Captured Frames: {liveResults.length}</span>
                            <span style={styles.frameInfo}>Frames saved to: /Model/analyzed_frames/</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Analyzed Frames Grid */}
                      {liveResults.length > 0 && (
                        <div style={styles.analyzedFramesSection}>
                          <h3 style={styles.sectionTitle}>Analyzed Frames</h3>
                          <div style={styles.framesGrid}>
                            {liveResults.slice().reverse().map((result, index) => (
                              <div key={index} style={styles.frameCard}>
                                <img
                                  src={`data:image/jpeg;base64,${result.frame}`}
                                  alt={`Analyzed Frame ${result.frameNumber}`}
                                  style={styles.frameImage}
                                />
                                <div style={styles.frameCardInfo}>
                                  <div style={styles.frameHeader}>
                                    <span style={styles.frameNumber}>Frame #{result.frameNumber}</span>
                                    <span style={styles.frameTime}>{result.timestamp}</span>
                                  </div>
                                  {result.detected_classes?.length > 0 && (
                                    <div style={styles.detected}>
                                      <strong>Detected:</strong> {result.detected_classes.join(', ')}
                                    </div>
                                  )}
                                  {result.missing_ppe?.length > 0 && (
                                    <div style={styles.missing}>
                                      <strong>Missing:</strong> {result.missing_ppe.join(', ')}
                                    </div>
                                  )}
                                  {result.filename && (
                                    <div style={styles.savedInfo}>
                                      <small>Saved: {result.filename}</small>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {/* Saved Frames Section */}
                  {savedFrames.length > 0 && (
                    <div style={styles.analyzedFramesSection}>
                      <h3 style={styles.sectionTitle}>Saved Analyzed Frames ({savedFrames.length})</h3>
                      <p style={styles.sectionDesc}>Previously captured and analyzed frames from local storage</p>
                      <div style={styles.framesGrid}>
                        {savedFrames.slice(0, 12).map((frame, index) => (
                          <div key={index} style={styles.frameCard}>
                            <img
                              src={`http://localhost:5001/api/camera/analyzed-frames/${frame.filename}`}
                              alt={`Saved Frame ${frame.filename}`}
                              style={styles.frameImage}
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                            <div style={styles.frameCardInfo}>
                              <div style={styles.frameHeader}>
                                <span style={styles.frameNumber}>{frame.filename}</span>
                                <span style={styles.frameTime}>{frame.created}</span>
                              </div>
                              <div style={styles.savedInfo}>
                                <small>Size: {(frame.size / 1024).toFixed(1)}KB</small>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {liveResults.length > 0 && (
                    <div style={styles.liveResultsContainer}>
                      <h3 style={styles.liveResultsTitle}>Live Analysis Results</h3>
                      <div style={styles.liveResultsList}>
                        {liveResults.slice(-5).reverse().map((result, index) => (
                          <div key={index} style={styles.liveResultItem}>
                            <div style={styles.resultHeader}>
                              <span style={styles.resultTime}>{result.timestamp}</span>
                              <span style={styles.resultFrame}>Frame #{result.frameNumber}</span>
                            </div>
                            {result.all_detected_items?.length > 0 && (
                              <div style={styles.resultContent}>
                                <span style={styles.resultLabel}>Detected:</span>
                                <span style={styles.resultValue}>
                                  {result.all_detected_items.join(', ')}
                                </span>
                              </div>
                            )}
                            {result.all_missing_ppe?.length > 0 && (
                              <div style={styles.resultContent}>
                                <span style={styles.resultLabel}>Missing PPE:</span>
                                <span style={{...styles.resultValue, color: '#e74c3c'}}>
                                  {result.all_missing_ppe.join(', ')}
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Email Configuration Section */}
        <div style={styles.emailConfigSection}>
          <div style={styles.emailHeader}>
            <h3 style={styles.emailTitle}>Email Alert Configuration</h3>
          </div>
          
          <div style={styles.emailControls}>
            <div style={styles.emailToggle}>
              <label style={styles.toggleLabel}>
                <input
                  type="checkbox"
                  checked={emailEnabled}
                  onChange={(e) => setEmailEnabled(e.target.checked)}
                  style={styles.checkbox}
                />
                <span style={styles.toggleText}>Enable PPE Email Alerts</span>
              </label>
            </div>
            
            {emailEnabled && (
              <div style={styles.emailInputGroup}>
                <label style={styles.emailLabel}>Recipient Email:</label>
                <input
                  type="email"
                  value={emailRecipient}
                  onChange={(e) => setEmailRecipient(e.target.value)}
                  style={styles.emailInput}
                  placeholder="Enter email address"
                />
              </div>
            )}
          </div>
          
          {/* Email Alert Section */}
          {emailEnabled && (
            <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e8f4fd', borderRadius: '8px' }}>
              <h3 style={styles.sectionTitle}>PPE Alert System</h3>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '10px' }}>
                {results && results.data ? (
                  results.data.all_missing_ppe && results.data.all_missing_ppe.length > 0 ? (
                  <>
                    <button 
                      style={{...styles.btn, backgroundColor: '#dc3545'}} 
                      onClick={() => sendRealPPEAlert(results.data, results.fileName || 'analyzed_video')}
                      disabled={isLoading}
                    >
                      � Send Real PPE Alert
                    </button>
                    <span style={{ fontSize: '14px', color: '#dc3545', fontWeight: 'bold' }}>
                      {results.data.all_missing_ppe.length} PPE violation(s) detected - Click to send alert
                    </span>
                  </>
                  ) : (
                    <>
                      <button 
                        style={{...styles.btn, backgroundColor: '#007bff'}} 
                        onClick={() => sendRealPPEAlert(results.data, results.fileName || 'analyzed_video')}
                        disabled={isLoading}
                      >
                        Send Analysis Report
                      </button>
                      <span style={{ fontSize: '14px', color: '#28a745', fontWeight: 'bold' }}>
                        Analysis completed - All required PPE detected - Click to send report
                      </span>
                    </>
                  )
                ) : (
                  <>
                    <button 
                      style={{...styles.btn, backgroundColor: '#6c757d'}} 
                      onClick={sendMockPPEEmail}
                      disabled={true}
                    >
                      No Analysis Data Available
                    </button>
                    <span style={{ fontSize: '14px', color: '#6c757d' }}>
                      Please upload video or put camera IP address to get real PPE analysis data
                    </span>
                  </>
                )}
              </div>
              <div style={{ fontSize: '12px', color: '#495057', fontStyle: 'italic' }}>
                Note: Emails are sent automatically when PPE violations are detected during analysis. 
                Use the manual button above to resend alerts if needed.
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
