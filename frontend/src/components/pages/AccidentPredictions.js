import React, { useState } from 'react';

const AccidentPredictions = () => {
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [threshold, setThreshold] = useState(30);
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

  // Send email alert function
  const sendEmailAlert = async (accidentAreas, fileName) => {
    if (!emailEnabled) return { success: false, message: 'Email alerts disabled' };

    try {
      const alertLevel = Math.max(...accidentAreas.map(a => parseFloat(a.riskScore || a.accident_risk_score || 0))) >= 70
        ? 'danger'
        : 'warning';

      const emailData = {
        recipient: emailRecipient,
        alertLevel,
        timestamp: new Date().toISOString(),
        fileName,
        accidentAreas,
        threshold
      };

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60000); // 60s timeout

      const response = await fetch('http://localhost:5001/api/send-accident-alert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailData),
        signal: controller.signal,
        mode: 'cors'
      });
      clearTimeout(timeout);

      if (!response.ok) {
        const text = await response.text().catch(() => 'No response body');
        return { success: false, message: `Email endpoint error: ${response.status} ${response.statusText} - ${text}` };
      }

      const result = await response.json().catch(() => ({}));

      if (result.success) {
        return {
          success: true,
          message: `Email alert sent successfully to ${emailRecipient}`
        };
      }

      return { success: false, message: result.error || result.message || 'Unknown error sending email' };
    } catch (error) {
      if (error.name === 'AbortError') {
        return { success: false, message: 'Email request timed out after 60 seconds' };
      }
      return {
        success: false,
        message: `Failed to send email: ${error.message}`
      };
    }
  };

  // Send Real Accident Alert with Analysis Data
  const sendRealAccidentAlert = async () => {
    if (!emailEnabled || !emailRecipient) {
      console.log('Email alerts disabled or no recipient set');
      return;
    }

    if (!results || !results.results) {
      showError('No analysis results available. Please analyze a video first.');
      return;
    }

    try {
      // Filter high-risk areas from real analysis results
      const accidentAreas = results.results.filter(result => 
        parseFloat(result.riskScore || result.accident_risk_score || 0) >= threshold
      );

      if (accidentAreas.length > 0) {
        const emailResponse = await sendEmailAlert(accidentAreas, 'analyzed_accident_risk_video');
        setEmailResult({
          ...emailResponse,
          message: emailResponse.message + ' (Real analysis data)'
        });
        console.log('Real accident alert email sent successfully');
      } else {
        showError('No high-risk accident areas found in the analysis.');
      }
    } catch (error) {
      console.error('Real accident email failed:', error);
      setEmailResult({
        success: false,
        message: `Failed to send real accident alert: ${error.message}`
      });
    }
  };

  // Send Mock Email with Sample Data (Disabled - Use Real Data Only)
  const sendMockEmail = async () => {
    // Check if we have real analysis results first
    if (results && results.results && results.results.length > 0) {
      const highRiskAreas = results.results.filter(result => 
        parseFloat(result.riskScore || result.accident_risk_score || 0) >= threshold
      );
      if (highRiskAreas.length > 0) {
        showError('Real analysis data is available! Please use "Send Real Alert" instead of mock data.');
        return;
      }
    }

    if (!emailEnabled || !emailRecipient) {
      showError('Please enable email alerts and set recipient email first');
      return;
    }

    // Show message to upload video instead of sending mock data
    showError('Please upload a video or put camera IP address to get real accident risk analysis data before sending alerts');
    return;
  };

  // Accident Detection Analysis
  const analyzeAccidentRisk = async () => {
    const fileInput = document.getElementById('accidentFile');
    const file = fileInput.files[0];
    
    if (!file) {
      showError('Please select a video or image file first');
      return;
    }

    showLoading();
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('threshold', threshold);

    try {
      // Quick health-check to give clearer error messages if backend is down or unreachable
      try {
        const healthResp = await fetch('http://localhost:5001/health', { method: 'GET', mode: 'cors' });
        if (!healthResp.ok) {
          throw new Error(`Backend health check failed: ${healthResp.status} ${healthResp.statusText}`);
        }
      } catch (healthErr) {
        throw new Error(`Cannot reach backend at http://localhost:5001 - ${healthErr.message}`);
      }

      // Use AbortController to timeout long requests
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 120000); // 120s timeout for analysis

      const response = await fetch('http://localhost:5001/api/analyze-accident-risk', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
        mode: 'cors'
      });
      clearTimeout(timeout);

      // If server responded but with error status, try to show body
      if (!response.ok) {
        const text = await response.text().catch(() => 'No response body');
        throw new Error(`Server returned ${response.status} ${response.statusText}: ${text}`);
      }

      const data = await response.json();

      if (data.success) {
        // Process the data to match our display format
        const processedData = {
          ...data,
          results: data.frames || data.images || [],
          totalAreas: data.frames?.length || data.images?.length || 0,
          averageRisk: data.frames?.length > 0 ? 
            (data.frames.reduce((sum, frame) => sum + parseFloat(frame.accident_risk_score || 0), 0) / data.frames.length).toFixed(1) :
            (data.images?.length > 0 ? 
              (data.images.reduce((sum, img) => sum + parseFloat(img.accident_risk_score || 0), 0) / data.images.length).toFixed(1) : 0)
        };

        // Add risk scores to results for consistency
        processedData.results = processedData.results.map(item => ({
          ...item,
          riskScore: item.accident_risk_score || item.riskScore || '0',
          reasons: item.risk_factors || item.reasons || ['Safety analysis completed']
        }));

        processedData.highRiskCount = processedData.results.filter(result => 
          parseFloat(result.riskScore || result.accident_risk_score || 0) >= threshold
        ).length;

        setResults(processedData);
        
        // Check for high-risk areas and send email alert if needed
        const accidentAreas = processedData.results.filter(result => 
          parseFloat(result.riskScore || result.accident_risk_score || 0) >= threshold
        );

        if (accidentAreas.length > 0 && emailEnabled) {
          const emailResponse = await sendEmailAlert(accidentAreas, file.name);
          setEmailResult(emailResponse);
        }
      } else {
        showError('Error: ' + (data.error || 'Unknown error from analysis endpoint'));
      }
    } catch (error) {
      // Differentiate AbortError (timeout) and network errors
      if (error.name === 'AbortError') {
        showError('Error: Request timed out. The server may be busy or taking too long to respond.');
      } else {
        showError('[!] Error:\n' + error.message);
      }
    } finally {
      hideLoading();
    }
  };

  const styles = {
    container: {
      maxWidth: '1400px',
      margin: '0 auto',
      padding: '0 20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    },
    hero: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '20px',
      padding: '60px 40px',
      textAlign: 'center',
      marginBottom: '40px',
      boxShadow: '0 20px 40px rgba(102, 126, 234, 0.15)',
      position: 'relative',
      overflow: 'hidden'
    },
    heroPattern: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'60\' height=\'60\' viewBox=\'0 0 60 60\'%3E%3Cg fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.1\'%3E%3Cpath d=\'m36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
      opacity: 0.1
    },
    title: {
      fontSize: '3.5rem',
      fontWeight: '800',
      color: 'white',
      marginBottom: '20px',
      textShadow: '0 4px 8px rgba(0,0,0,0.3)',
      position: 'relative',
      zIndex: 1
    },
    subtitle: {
      fontSize: '1.3rem',
      color: 'rgba(255, 255, 255, 0.9)',
      marginBottom: '0',
      fontWeight: '400',
      position: 'relative',
      zIndex: 1
    },
    mainContent: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '30px',
      marginBottom: '40px'
    },
    card: {
      background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
      borderRadius: '20px',
      padding: '30px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      transition: 'all 0.3s ease',
      position: 'relative'
    },
    cardHover: {
      transform: 'translateY(-5px)',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.12)'
    },
    uploadSection: {
      gridColumn: 'span 2',
      textAlign: 'center',
      background: 'linear-gradient(145deg, #f1f5f9 0%, #e2e8f0 100%)',
      border: '3px dashed #94a3b8',
      borderRadius: '20px',
      padding: '40px',
      transition: 'all 0.3s ease',
      position: 'relative',
      overflow: 'hidden'
    },
    uploadSectionActive: {
      borderColor: '#667eea',
      background: 'linear-gradient(145deg, #f0f4ff 0%, #e0e7ff 100%)',
      transform: 'scale(1.02)'
    },
    sectionTitle: {
      fontSize: '1.8rem',
      fontWeight: '700',
      color: '#1e293b',
      marginBottom: '25px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    fileInput: {
      display: 'none'
    },
    fileInputLabel: {
      display: 'inline-block',
      padding: '15px 30px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      borderRadius: '12px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
      margin: '15px 0'
    },
    input: {
      padding: '12px 16px',
      border: '2px solid #e2e8f0',
      borderRadius: '12px',
      fontSize: '16px',
      fontWeight: '500',
      color: '#374151',
      background: 'white',
      transition: 'all 0.3s ease',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.05)'
    },
    inputFocus: {
      borderColor: '#667eea',
      boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)'
    },
    btn: {
      background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
      color: 'white',
      border: 'none',
      padding: '14px 28px',
      borderRadius: '12px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px'
    },
    btnSuccess: {
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      color: 'white',
      border: 'none',
      padding: '16px 32px',
      borderRadius: '12px',
      cursor: 'pointer',
      fontSize: '18px',
      fontWeight: '700',
      transition: 'all 0.3s ease',
      boxShadow: '0 6px 20px rgba(16, 185, 129, 0.3)',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '10px'
    },
    btnPurple: {
      background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '10px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px'
    },
    loading: {
      textAlign: 'center',
      padding: '60px 40px',
      background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
      borderRadius: '20px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)'
    },
    loadingSpinner: {
      width: '50px',
      height: '50px',
      border: '4px solid #e2e8f0',
      borderTop: '4px solid #667eea',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
      margin: '0 auto 20px'
    },
    error: {
      background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
      border: '1px solid #fecaca',
      color: '#dc2626',
      padding: '20px',
      borderRadius: '12px',
      margin: '20px 0',
      boxShadow: '0 4px 12px rgba(220, 38, 38, 0.1)'
    },
    success: {
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
      border: '1px solid #bbf7d0',
      color: '#16a34a',
      padding: '20px',
      borderRadius: '12px',
      margin: '20px 0',
      boxShadow: '0 4px 12px rgba(22, 163, 74, 0.1)'
    },
    configGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '20px',
      alignItems: 'start'
    },
    configItem: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    },
    configLabel: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#374151',
      marginBottom: '8px'
    },
    checkbox: {
      width: '20px',
      height: '20px',
      accentColor: '#667eea'
    },
    emailTest: {
      gridColumn: 'span 2',
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      padding: '25px',
      borderRadius: '16px',
      border: '1px solid #bfdbfe',
      marginTop: '20px'
    },
    results: {
      marginTop: '40px'
    },
    summary: {
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      padding: '30px',
      borderRadius: '20px',
      marginBottom: '30px',
      border: '1px solid #e2e8f0'
    },
    summaryGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '20px'
    },
    summaryItem: {
      textAlign: 'center',
      padding: '20px',
      background: 'white',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
    },
    summaryNumber: {
      fontSize: '2.5rem',
      fontWeight: '800',
      color: '#667eea',
      display: 'block'
    },
    summaryLabel: {
      fontSize: '14px',
      color: '#64748b',
      fontWeight: '500',
      marginTop: '8px'
    },
    riskItem: {
      background: 'white',
      borderRadius: '16px',
      padding: '24px',
      margin: '20px 0',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
      border: '1px solid #e2e8f0',
      transition: 'all 0.3s ease'
    },
    riskHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px'
    },
    riskTitle: {
      fontSize: '1.2rem',
      fontWeight: '700',
      color: '#1e293b'
    },
    riskScore: {
      padding: '8px 16px',
      borderRadius: '20px',
      fontSize: '14px',
      fontWeight: '700'
    },
    highRisk: {
      border: '2px solid #ef4444',
      background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)'
    },
    highRiskScore: {
      background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      color: 'white'
    },
    mediumRisk: {
      border: '2px solid #f59e0b',
      background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)'
    },
    mediumRiskScore: {
      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      color: 'white'
    },
    lowRisk: {
      border: '2px solid #10b981',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'
    },
    lowRiskScore: {
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      color: 'white'
    },
    riskList: {
      listStyle: 'none',
      padding: '0',
      margin: '16px 0'
    },
    riskListItem: {
      padding: '8px 0',
      borderBottom: '1px solid #f1f5f9',
      fontSize: '14px',
      color: '#475569',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    confidence: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#64748b',
      marginTop: '12px'
    }
  };

  return (
    <div style={{ margin: '0', padding: '20px', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', minHeight: '100vh' }}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          .file-input-label:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4) !important;
          }
          
          .btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15) !important;
          }
          
          .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.12) !important;
          }
          
          .risk-item:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1) !important;
          }
        `}
      </style>
      
      <div style={styles.container}>
        {/* Hero Section */}
        <div style={styles.hero}>
          <div style={styles.heroPattern}></div>
          <h1 style={styles.title}>Accident Risk Detection</h1>
          <p style={styles.subtitle}>
            AI-powered safety analysis system for workplace accident prevention
          </p>
        </div>

        {/* Main Content Grid */}
        <div style={styles.mainContent}>
          {/* File Upload Section */}
          <div style={styles.uploadSection} className="upload-section">
            <h2 style={styles.sectionTitle}>
              📁 Upload Media File
            </h2>
            <p style={{ color: '#64748b', marginBottom: '25px', fontSize: '16px' }}>
              Select a video or image file to analyze for potential safety risks
            </p>
            <input 
              type="file" 
              id="accidentFile" 
              accept="video/*,image/*" 
              style={styles.fileInput} 
            />
            <label 
              htmlFor="accidentFile" 
              style={styles.fileInputLabel}
              className="file-input-label"
            >
              📎 Choose File
            </label>
            <br />
            <button 
              style={styles.btnSuccess} 
              onClick={analyzeAccidentRisk}
              className="btn"
            >
              Analyze Safety Risk
            </button>
          </div>

          {/* Configuration Section */}
          <div style={styles.card} className="card">
            <h2 style={styles.sectionTitle}>
              Configuration
            </h2>
            <div style={styles.configGrid}>
              <div style={styles.configItem}>
                <label style={styles.configLabel}>Risk Threshold (%)</label>
                <input
                  type="number"
                  value={threshold}
                  onChange={(e) => setThreshold(parseInt(e.target.value))}
                  min="0"
                  max="100"
                  style={styles.input}
                />
              </div>
              <div style={styles.configItem}>
                <label style={styles.configLabel}>
                  <input
                    type="checkbox"
                    checked={emailEnabled}
                    onChange={(e) => setEmailEnabled(e.target.checked)}
                    style={styles.checkbox}
                  />
                  <span style={{ marginLeft: '12px' }}>Enable Email Alerts</span>
                </label>
              </div>
              {emailEnabled && (
                <div style={styles.configItem}>
                  <label style={styles.configLabel}>Email Recipient</label>
                  <input
                    type="email"
                    value={emailRecipient}
                    onChange={(e) => setEmailRecipient(e.target.value)}
                    style={styles.input}
                    placeholder="Enter email address"
                  />
                </div>
              )}
            </div>
            
            {/* Accident Alert System */}
            {emailEnabled && (
              <div style={styles.emailTest}>
                <h3 style={{ ...styles.sectionTitle, fontSize: '1.4rem', marginBottom: '15px' }}>
                  Accident Alert System
                </h3>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '10px' }}>
                  {results && results.results && results.results.length > 0 ? (
                    (() => {
                      const highRiskAreas = results.results.filter(result => 
                        parseFloat(result.riskScore || result.accident_risk_score || 0) >= threshold
                      );
                      return highRiskAreas.length > 0 ? (
                        <>
                          <button 
                            style={{...styles.btnPurple, backgroundColor: '#dc3545'}}
                            onClick={sendRealAccidentAlert}
                            disabled={isLoading}
                            className="btn"
                          >
                            � Send Real Accident Alert
                          </button>
                          <span style={{ fontSize: '14px', color: '#dc3545', fontWeight: 'bold' }}>
                            {highRiskAreas.length} high-risk area(s) detected (≥{threshold}% risk) - Click to send alert
                          </span>
                        </>
                      ) : (
                        <>
                          <button 
                            style={{...styles.btnPurple, backgroundColor: '#28a745'}}
                            disabled={true}
                            className="btn"
                          >
                            No High-Risk Areas Detected
                          </button>
                          <span style={{ fontSize: '14px', color: '#28a745' }}>
                            All analyzed areas are below {threshold}% risk threshold
                          </span>
                        </>
                      );
                    })()
                  ) : (
                    <>
                      <button 
                        style={{...styles.btnPurple, backgroundColor: '#6c757d'}}
                        onClick={sendMockEmail}
                        disabled={true}
                        className="btn"
                      >
                        No Analysis Data Available
                      </button>
                      <span style={{ fontSize: '14px', color: '#6c757d' }}>
                        Please upload video or put camera IP address to get real accident risk analysis data
                      </span>
                    </>
                  )}
                </div>
                <div style={{ fontSize: '12px', color: '#495057', fontStyle: 'italic' }}>
                  Note: Emails are sent automatically when high-risk accident areas are detected during analysis. 
                  Use the manual button above to resend alerts if needed.
                </div>
              </div>
            )}
          </div>
        </div>

        {isLoading && (
          <div style={styles.loading}>
            <div style={styles.loadingSpinner}></div>
            <h3 style={{ color: '#667eea', fontSize: '1.5rem', marginBottom: '10px' }}>
              🔄 Analyzing Safety Risks...
            </h3>
            <p style={{ color: '#64748b', fontSize: '16px' }}>
              This may take a few moments depending on file size
            </p>
          </div>
        )}

        {error && (
          <div style={styles.error}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>[!]</span>
              <strong>Error:</strong> {error}
            </div>
          </div>
        )}

        {emailResult && (
          <div style={emailResult.success ? styles.success : styles.error}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '20px' }}>
                  {emailResult.success ? '[OK]' : '[ERROR]'}
                </span>
                <div>
                  <strong>Email Alert:</strong> {emailResult.message}
                </div>
              </div>
              <button 
                onClick={() => setEmailResult(null)} 
                style={{ 
                  background: 'none', 
                  border: 'none', 
                  fontSize: '20px', 
                  cursor: 'pointer',
                  color: 'inherit',
                  padding: '5px 10px',
                  borderRadius: '50%',
                  transition: 'background-color 0.2s ease'
                }}
                onMouseOver={(e) => e.target.style.backgroundColor = 'rgba(0,0,0,0.1)'}
                onMouseOut={(e) => e.target.style.backgroundColor = 'transparent'}
              >
                ×
              </button>
            </div>
          </div>
        )}

        {results && (
          <div style={styles.results}>
            <h2 style={{ ...styles.sectionTitle, fontSize: '2.2rem', textAlign: 'center', marginBottom: '30px' }}>
              Analysis Results
            </h2>
            
            {/* Summary Cards */}
            <div style={styles.summary}>
              <h3 style={{ ...styles.sectionTitle, fontSize: '1.6rem', marginBottom: '25px', textAlign: 'center' }}>
                Risk Analysis Summary
              </h3>
              <div style={styles.summaryGrid}>
                <div style={styles.summaryItem}>
                  <span style={styles.summaryNumber}>{results.totalAreas || 0}</span>
                  <div style={styles.summaryLabel}>Total Areas Analyzed</div>
                </div>
                <div style={styles.summaryItem}>
                  <span style={{ ...styles.summaryNumber, color: '#ef4444' }}>
                    {results.highRiskCount || 0}
                  </span>
                  <div style={styles.summaryLabel}>High-Risk Areas (≥{threshold}%)</div>
                </div>
                <div style={styles.summaryItem}>
                  <span style={{ 
                    ...styles.summaryNumber, 
                    color: parseFloat(results.averageRisk || 0) >= 70 ? '#ef4444' : 
                           parseFloat(results.averageRisk || 0) >= 40 ? '#f59e0b' : '#10b981'
                  }}>
                    {results.averageRisk || 0}%
                  </span>
                  <div style={styles.summaryLabel}>Average Risk Score</div>
                </div>
              </div>
            </div>
            
            {/* Risk Areas List */}
            {results.results && results.results.length > 0 && (
              <div>
                <h3 style={{ ...styles.sectionTitle, fontSize: '1.8rem', marginBottom: '25px' }}>
                  Detected Risk Areas
                </h3>
                {results.results.map((item, index) => {
                  const riskScore = parseFloat(item.riskScore);
                  let riskStyle = { ...styles.riskItem };
                  let scoreStyle = styles.riskScore;
                  let riskIcon = '🟢';
                  
                  if (riskScore >= 70) {
                    riskStyle = { ...styles.riskItem, ...styles.highRisk };
                    scoreStyle = { ...styles.riskScore, ...styles.highRiskScore };
                    riskIcon = '🔴';
                  } else if (riskScore >= 40) {
                    riskStyle = { ...styles.riskItem, ...styles.mediumRisk };
                    scoreStyle = { ...styles.riskScore, ...styles.mediumRiskScore };
                    riskIcon = '🟡';
                  } else {
                    riskStyle = { ...styles.riskItem, ...styles.lowRisk };
                    scoreStyle = { ...styles.riskScore, ...styles.lowRiskScore };
                    riskIcon = '🟢';
                  }

                  return (
                    <div key={index} style={riskStyle} className="risk-item">
                      <div style={styles.riskHeader}>
                        <div style={styles.riskTitle}>
                          {riskIcon} {item.type === 'frame' ? `Frame at ${item.timestamp}s` : `Area ${index + 1}`}
                        </div>
                        <div style={scoreStyle}>
                          Risk Score: {item.riskScore}%
                        </div>
                      </div>
                      
                      <div>
                        <strong style={{ color: '#374151', fontSize: '16px' }}>Safety Issues Detected:</strong>
                        <ul style={styles.riskList}>
                          {item.reasons?.map((reason, idx) => (
                            <li key={idx} style={styles.riskListItem}>
                              <span style={{ color: '#ef4444' }}>•</span>
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {item.confidence && (
                        <div style={styles.confidence}>
                          <span>[CHART]</span>
                          <strong>Confidence Level:</strong> 
                          <span style={{ 
                            color: parseFloat(item.confidence) >= 0.8 ? '#10b981' : 
                                   parseFloat(item.confidence) >= 0.6 ? '#f59e0b' : '#ef4444',
                            fontWeight: '600'
                          }}>
                            {(parseFloat(item.confidence) * 100).toFixed(1)}%
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AccidentPredictions;
