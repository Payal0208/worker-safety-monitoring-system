import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const SafetyReport = () => {
  const navigate = useNavigate();

  const reportFeatures = [
    {
      icon: "📊",
      title: "Real-time Analytics",
      description: "Live safety metrics and performance indicators updated in real-time across all departments",
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    },
    {
      icon: "🔍",
      title: "Deep Insights",
      description: "AI-powered analysis revealing hidden patterns and emerging risk factors before they become incidents",
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
    },
    {
      icon: "📈",
      title: "Trend Analysis",
      description: "Historical data tracking and predictive safety forecasting to anticipate future challenges",
      gradient: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
    },
    {
      icon: "⚡",
      title: "Instant Reports",
      description: "Generate comprehensive, professional safety reports with single-click automation",
      gradient: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
    },
    {
      icon: "🎯",
      title: "Actionable Intelligence",
      description: "Clear, prioritized recommendations and safety actions based on data-driven insights",
      gradient: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)"
    },
    {
      icon: "🛡️",
      title: "Compliance Ready",
      description: "Automated regulatory compliance documentation meeting all industry standards and requirements",
      gradient: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)"
    }
  ];

  // Clean, modern styling
  const styles = {
    container: {
      padding: '2rem 0', 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)'
    },
    headerCard: {
      border: 'none',
      borderRadius: '25px',
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)',
      padding: '3rem 2rem',
      textAlign: 'center'
    },
    featureCard: {
      border: 'none',
      borderRadius: '20px',
      background: 'white',
      boxShadow: '0 5px 20px rgba(0, 0, 0, 0.06)',
      transition: 'all 0.3s ease',
      height: '100%',
      overflow: 'hidden',
      position: 'relative'
    },
    backButton: {
      background: 'white',
      border: '2px solid #e9ecef',
      color: '#495057',
      borderRadius: '12px',
      padding: '0.6rem 1.5rem',
      fontWeight: '600',
      marginBottom: '2rem'
    },
    ctaSection: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '25px',
      padding: '3rem 2rem',
      textAlign: 'center',
      color: 'white'
    }
  };

  return (
    <Container style={styles.container}>
      {/* Header Section */}
      <Row className="mb-5">
        <Col>
          <Button 
            style={styles.backButton}
            onClick={() => navigate('/')}
          >
            ← Back to Dashboard
          </Button>
          <Card style={styles.headerCard}>
            <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>📊</div>
            <h1 style={{ 
              fontWeight: '800', 
              marginBottom: '1rem',
              color: '#2c3e50',
              fontSize: '3rem'
            }}>
              Intelligent Safety Reporting
            </h1>
            <p style={{ 
              fontSize: '1.3rem', 
              color: '#6c757d',
              marginBottom: '2rem',
              lineHeight: '1.6'
            }}>
              Transform safety data into actionable intelligence with our advanced reporting platform
            </p>
            <div style={{
              display: 'inline-block',
              padding: '0.8rem 2rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              borderRadius: '50px',
              fontWeight: '600',
              fontSize: '1.1rem'
            }}>
              🚀 AI-Powered Insights
            </div>
          </Card>
        </Col>
      </Row>

      {/* Features Grid */}
      <Row className="g-4 mb-5">
        {reportFeatures.map((feature, index) => (
          <Col md={6} lg={4} key={index}>
            <Card 
              style={styles.featureCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 5px 20px rgba(0, 0, 0, 0.06)';
              }}
            >
              <Card.Body style={{ padding: '2.5rem 2rem', textAlign: 'center' }}>
                <div 
                  style={{
                    fontSize: '4rem',
                    marginBottom: '1.5rem',
                    background: feature.gradient,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block'
                  }}
                >
                  {feature.icon}
                </div>
                <h5 style={{ 
                  fontWeight: '700',
                  marginBottom: '1rem',
                  color: '#2c3e50',
                  fontSize: '1.3rem'
                }}>
                  {feature.title}
                </h5>
                <p style={{ 
                  color: '#6c757d',
                  margin: 0,
                  lineHeight: '1.6',
                  fontSize: '0.95rem'
                }}>
                  {feature.description}
                </p>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Benefits Section */}
      <Row className="mb-5">
        <Col md={8} className="mx-auto">
          <Card style={{ 
            border: 'none', 
            borderRadius: '20px', 
            background: 'white',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)',
            padding: '2.5rem'
          }}>
            <div className="text-center">
              <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>🎯</div>
              <h3 style={{ 
                fontWeight: '700', 
                color: '#2c3e50',
                marginBottom: '1rem'
              }}>
                Why Safety Reporting Matters
              </h3>
              <p style={{ 
                color: '#6c757d',
                fontSize: '1.1rem',
                lineHeight: '1.7',
                marginBottom: '2rem'
              }}>
                Effective safety reporting transforms raw data into strategic insights that drive proactive safety measures, 
                reduce workplace incidents, and create a culture of continuous improvement and accountability.
              </p>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '2rem',
                flexWrap: 'wrap'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Compliance</small>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🛡️</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Protection</small>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📈</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Improvement</small>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💡</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Insights</small>
                </div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* CTA Section */}
      <Row>
        <Col>
          <div style={styles.ctaSection}>
            <h3 style={{ 
              fontWeight: '700',
              marginBottom: '1rem',
              fontSize: '2rem'
            }}>
              Ready to Enhance Your Safety Strategy?
            </h3>
            <p style={{ 
              opacity: '0.9',
              marginBottom: '2rem',
              fontSize: '1.1rem'
            }}>
              Start leveraging the power of intelligent safety reporting to protect your workforce and drive continuous improvement
            </p>
            <Button 
              style={{
                background: 'white',
                color: '#667eea',
                border: 'none',
                borderRadius: '15px',
                padding: '1rem 2.5rem',
                fontWeight: '700',
                fontSize: '1.1rem'
              }}
              onClick={() => navigate('/')}
            >
              Explore Dashboard
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default SafetyReport;