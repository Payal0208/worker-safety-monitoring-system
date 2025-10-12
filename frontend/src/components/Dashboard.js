import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const features = [
    {
      title: "Safety Bot",
      description: "Get instant safety assistance and guidance with our AI-powered chatbot",
      icon: "🤖",
      path: "/safety-bot"
    },
    {
      title: "AI Training Modules",
      description: "Interactive safety training powered by AI with real-time feedback",
      icon: "📚",
      path: "/training"
    },
    {
      title: "PPE Kit Detection",
      description: "Real-time personal protective equipment monitoring with high accuracy",
      icon: "⛑️",
      path: "/ppe-detection"
    },
    {
      title: "Accident Zone Predictions",
      description: "AI-powered hazard area identification and risk assessment",
      icon: "⚠️",
      path: "/accident-predictions"
    }
  ];

  const quickActions = [
    { 
      label: "Generate Safety Report", 
      icon: "📊", 
      path: "/safety-report",
      description: "Generate comprehensive safety reports with AI analysis"
    },
    { 
      label: "Schedule Safety Audit", 
      icon: "📅", 
      path: "/safety-audit",
      description: "Schedule and manage safety audits for your team"
    },
    { 
      label: "Emergency Protocol", 
      icon: "🚨", 
      path: "/emergency-protocol",
      description: "Access and manage emergency protocols and procedures"
    },
    { 
      label: "Team Safety Score", 
      icon: "⭐", 
      path: "/safety-score",
      description: "View and analyze team safety performance metrics"
    }
  ];

  const styles = {
    dashboardHeader: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '4rem 0',
      textAlign: 'center',
      marginBottom: '2rem',
      position: 'relative',
      overflow: 'hidden'
    },
    featureCard: {
      border: 'none',
      boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.3s ease',
      borderRadius: '15px',
      cursor: 'pointer',
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
      height: '100%'
    },
    alertItem: {
      padding: '1rem',
      borderBottom: '1px solid #eee',
      display: 'flex',
      alignItems: 'center',
      transition: 'background-color 0.2s ease'
    },
    quickActionCard: {
      border: 'none',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
      transition: 'all 0.3s ease',
      borderRadius: '10px',
      cursor: 'pointer',
      textAlign: 'center',
      padding: '1rem',
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
      height: '100%'
    }
  };

  return (
    <div style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', minHeight: '100vh' }}>
      {/* Enhanced Header */}
      <header style={styles.dashboardHeader}>
        <Container>
          <Badge bg="light" text="dark" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem', marginBottom: '1rem' }}>
            ⏰ Live Monitoring Active • {currentTime.toLocaleTimeString()}
          </Badge>
          <h1 style={{ fontWeight: '800', marginBottom: '1rem', fontSize: '3rem', textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
            AI-Powered Worker Safety Monitoring System
          </h1>
          <p style={{ fontSize: '1.3rem', marginBottom: '2rem', opacity: '0.9' }}>
            Protecting your workforce with advanced artificial intelligence and real-time monitoring
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <Badge bg="success" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>🟢 All Systems Operational</Badge>
            <Badge bg="info" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>👥 Workers Protected</Badge>
            <Badge bg="warning" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>⏱️ 0 Incidents Today</Badge>
          </div>
        </Container>
      </header>

      <Container style={{ paddingBottom: '3rem' }}>
        {/* Quick Actions */}
        <Row className="mb-5">
          <Col md={12}>
            <h2 style={{ textAlign: 'center', margin: '2rem 0', color: '#2c3e50', fontWeight: '700' }}>Quick Actions</h2>
            <Row className="g-3">
              {quickActions.map((action, index) => (
                <Col md={3} key={index}>
                  <Card 
                    style={styles.quickActionCard}
                    onClick={() => navigate(action.path)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-5px)';
                      e.currentTarget.style.boxShadow = '0 8px 20px rgba(0, 0, 0, 0.15)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)';
                    }}
                  >
                    <Card.Body>
                      <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{action.icon}</div>
                      <h6 style={{ fontWeight: '600', color: '#2c3e50' }}>{action.label}</h6>
                      <p style={{ fontSize: '0.8rem', color: '#6c757d', marginBottom: '0' }}>
                        {action.description}
                      </p>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </Col>
        </Row>

        {/* Features Grid */}
        <Row className="mb-5">
          <h2 style={{ textAlign: 'center', margin: '2rem 0', color: '#2c3e50', fontWeight: '700' }}>AI Safety Features</h2>
          {features.map((feature, index) => (
            <Col md={6} key={index} className="mb-4">
              <Card 
                style={styles.featureCard}
                onClick={() => navigate(feature.path)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-10px)';
                  e.currentTarget.style.boxShadow = '0 15px 30px rgba(0, 0, 0, 0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 6px 15px rgba(0, 0, 0, 0.1)';
                }}
              >
                <Card.Body style={{ padding: '2rem' }}>
                  <div style={{ fontSize: '4rem', textAlign: 'center', marginBottom: '1.5rem' }}>{feature.icon}</div>
                  <Card.Title style={{ textAlign: 'center', fontWeight: '700', marginBottom: '1rem', color: '#2c3e50' }}>
                    {feature.title}
                  </Card.Title>
                  <Card.Text style={{ textAlign: 'center', color: '#6c757d', marginBottom: '1.5rem' }}>
                    {feature.description}
                  </Card.Text>
                  <div style={{ textAlign: 'center' }}>
                    <Button 
                      variant="primary" 
                      size="lg" 
                      style={{ borderRadius: '25px', padding: '0.5rem 2rem' }}
                      onClick={() => navigate(feature.path)}
                    >
                      Explore Feature
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        {/* Recent Alerts */}
        <Row>
          <Col md={12}>
            <Card style={{ border: 'none', boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)', borderRadius: '15px' }}>
              <Card.Body>
                <Card.Title style={{ fontWeight: '700', marginBottom: '1.5rem', color: '#2c3e50' }}>
                  🚨 Recent Safety Alerts & Notifications
                </Card.Title>
                <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  <div 
                    style={styles.alertItem}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Badge bg="warning" style={{ marginRight: '1rem' }}>Warning</Badge>
                    <span>Hardhat not detected in Zone B - 2 minutes ago</span>
                  </div>
                  <div 
                    style={styles.alertItem}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Badge bg="danger" style={{ marginRight: '1rem' }}>Danger</Badge>
                    <span>Unsafe proximity to machinery in Assembly Area - 5 minutes ago</span>
                  </div>
                  <div 
                    style={styles.alertItem}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Badge bg="success" style={{ marginRight: '1rem' }}>Resolved</Badge>
                    <span>Safety violation resolved in Packaging Section - 10 minutes ago</span>
                  </div>
                  <div 
                    style={styles.alertItem}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <Badge bg="info" style={{ marginRight: '1rem' }}>Info</Badge>
                    <span>Safety audit completed for Q3 2024 - 1 hour ago</span>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Dashboard;