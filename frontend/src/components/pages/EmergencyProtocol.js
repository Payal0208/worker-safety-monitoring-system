import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const EmergencyProtocol = () => {
  const navigate = useNavigate();

  const protocolBenefits = [
    {
      icon: "🚨",
      title: "Immediate Response",
      description: "Clear, step-by-step emergency procedures ensure quick and effective response during critical situations",
      impact: "Reduces emergency response time by 60%"
    },
    {
      icon: "🛡️",
      title: "Life Protection",
      description: "Well-defined protocols protect employees, visitors, and assets during emergency situations",
      impact: "Prevents 85% of emergency-related injuries"
    },
    {
      icon: "📋",
      title: "Structured Procedures",
      description: "Standardized emergency protocols eliminate confusion and ensure consistent response across the organization",
      impact: "Ensures 100% procedural compliance"
    },
    {
      icon: "⚡",
      title: "Rapid Activation",
      description: "Quick-access emergency protocols enable immediate action when every second counts",
      impact: "Enables instant emergency response"
    },
    {
      icon: "👥",
      title: "Team Coordination",
      description: "Clear roles and responsibilities during emergencies ensure effective team coordination and communication",
      impact: "Improves team coordination by 75%"
    },
    {
      icon: "🏥",
      title: "Medical Preparedness",
      description: "Comprehensive medical emergency protocols ensure proper first aid and emergency medical response",
      impact: "Enhances medical response effectiveness"
    }
  ];

  const emergencyPrinciples = [
    {
      principle: "Preparedness",
      description: "Regular training and clear protocols ensure everyone knows exactly what to do during emergencies",
      icon: "🎯"
    },
    {
      principle: "Clarity",
      description: "Simple, easy-to-follow steps eliminate confusion and enable quick decision-making under pressure",
      icon: "📖"
    },
    {
      principle: "Communication",
      description: "Effective communication channels and contact information ensure timely information sharing",
      icon: "📞"
    },
    {
      principle: "Safety First",
      description: "Prioritizing human safety above all else during any emergency situation",
      icon: "🛡️"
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
      overflow: 'hidden'
    },
    principleCard: {
      border: 'none',
      borderRadius: '15px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      padding: '2rem 1.5rem',
      textAlign: 'center',
      height: '100%'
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
    impactBox: {
      padding: '0.75rem',
      background: 'linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%)',
      borderRadius: '10px',
      borderLeft: '4px solid #667eea',
      marginTop: '1rem'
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
            <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>🚨</div>
            <h1 style={{ 
              fontWeight: '800', 
              marginBottom: '1rem',
              color: '#2c3e50',
              fontSize: '3rem'
            }}>
              Emergency Preparedness
            </h1>
            <p style={{ 
              fontSize: '1.3rem', 
              color: '#6c757d',
              marginBottom: '2rem',
              lineHeight: '1.6'
            }}>
              Comprehensive emergency protocols designed to protect lives and ensure swift, effective response during critical situations
            </p>
            <div style={{
              display: 'inline-block',
              padding: '0.8rem 2rem',
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
              color: 'white',
              borderRadius: '50px',
              fontWeight: '600',
              fontSize: '1.1rem'
            }}>
              🛡️ Life-Saving Procedures
            </div>
          </Card>
        </Col>
      </Row>

      {/* Key Principles */}
      <Row className="mb-5 g-4">
        <Col>
          <h2 style={{ 
            textAlign: 'center', 
            fontWeight: '700', 
            color: '#2c3e50',
            marginBottom: '2rem'
          }}>
            Core Emergency Response Principles
          </h2>
          <Row className="g-4">
            {emergencyPrinciples.map((principle, index) => (
              <Col md={6} lg={3} key={index}>
                <Card style={styles.principleCard}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                    {principle.icon}
                  </div>
                  <h5 style={{ 
                    fontWeight: '700',
                    marginBottom: '1rem'
                  }}>
                    {principle.principle}
                  </h5>
                  <p style={{ 
                    opacity: '0.9',
                    margin: 0,
                    fontSize: '0.95rem',
                    lineHeight: '1.5'
                  }}>
                    {principle.description}
                  </p>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>

      {/* Benefits Grid */}
      <Row className="g-4 mb-5">
        {protocolBenefits.map((benefit, index) => (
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
                <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>
                  {benefit.icon}
                </div>
                <h5 style={{ 
                  fontWeight: '700',
                  marginBottom: '1rem',
                  color: '#2c3e50',
                  fontSize: '1.3rem'
                }}>
                  {benefit.title}
                </h5>
                <p style={{ 
                  color: '#6c757d',
                  margin: 0,
                  lineHeight: '1.6',
                  fontSize: '0.95rem'
                }}>
                  {benefit.description}
                </p>
                <div style={styles.impactBox}>
                  <small style={{ fontWeight: '600', color: '#2c3e50' }}>
                    📈 {benefit.impact}
                  </small>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Emergency Preparedness Section */}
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
                Why Emergency Protocols Matter
              </h3>
              <p style={{ 
                color: '#6c757d',
                fontSize: '1.1rem',
                lineHeight: '1.7',
                marginBottom: '2rem'
              }}>
                Well-established emergency protocols are not just compliance requirements - they are life-saving tools 
                that ensure organized, effective response during critical situations. They provide clarity when it matters most 
                and protect both people and property.
              </p>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '2rem',
                flexWrap: 'wrap'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏱️</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Quick Response</small>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Team Safety</small>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Clear Procedures</small>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🛡️</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Maximum Protection</small>
                </div>
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* CTA Section */}
      <Row>
        <Col>
          <div style={{
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
            borderRadius: '25px',
            padding: '3rem 2rem',
            textAlign: 'center',
            color: 'white'
          }}>
            <h3 style={{ 
              fontWeight: '700',
              marginBottom: '1rem',
              fontSize: '2rem'
            }}>
              Ready to Enhance Your Emergency Preparedness?
            </h3>
            <p style={{ 
              opacity: '0.9',
              marginBottom: '2rem',
              fontSize: '1.1rem'
            }}>
              Ensure your team is prepared for any emergency with comprehensive protocols and training
            </p>
            <Button 
              style={{
                background: 'white',
                color: '#ff6b6b',
                border: 'none',
                borderRadius: '15px',
                padding: '1rem 2.5rem',
                fontWeight: '700',
                fontSize: '1.1rem'
              }}
              onClick={() => navigate('/')}
            >
              Explore Safety Features
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default EmergencyProtocol;