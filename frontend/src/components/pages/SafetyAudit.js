import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const SafetyAudit = () => {
  const navigate = useNavigate();

  const auditBenefits = [
    {
      title: "🚨 Proactive Risk Identification",
      description: "Safety audits help identify potential hazards before they lead to accidents, allowing for preventive measures to be implemented.",
      impact: "Reduces workplace incidents by up to 65%"
    },
    {
      title: "📋 Regulatory Compliance",
      description: "Regular audits ensure your organization meets all safety regulations and standards, avoiding legal penalties and fines.",
      impact: "Ensures 100% compliance with OSHA standards"
    },
    {
      title: "💡 Continuous Improvement",
      description: "Audits provide valuable insights for improving safety procedures and creating a safer work environment.",
      impact: "Drives year-over-year safety improvements"
    },
    {
      title: "👥 Employee Safety Awareness",
      description: "Regular auditing promotes safety consciousness among employees and reinforces safe work practices.",
      impact: "Increases safety compliance by 40%"
    },
    {
      title: "💰 Cost Reduction",
      description: "Preventing accidents through audits reduces costs associated with injuries, downtime, and insurance claims.",
      impact: "Saves up to $4 for every $1 invested in safety"
    },
    {
      title: "🏆 Safety Culture Development",
      description: "Consistent auditing helps build a strong safety culture where employees prioritize safety in all operations.",
      impact: "Creates lasting behavioral safety changes"
    }
  ];

  // CSS styles object
  const styles = {
    container: {
      padding: '2rem 0', 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
    },
    mainCard: {
      border: 'none', 
      boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)', 
      borderRadius: '15px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white'
    },
    benefitCard: {
      border: 'none', 
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)', 
      borderRadius: '15px',
      height: '100%',
      transition: 'transform 0.3s ease, box-shadow 0.3s ease',
      cursor: 'pointer'
    },
    keyTakeawayCard: {
      border: 'none', 
      boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)', 
      borderRadius: '15px',
      background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
      color: 'white'
    },
    impactBox: {
      padding: '0.75rem',
      background: 'linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%)',
      borderRadius: '10px',
      borderLeft: '4px solid #667eea'
    }
  };

  return (
    <Container style={styles.container}>
      <Row className="mb-4">
        <Col>
          <Button variant="outline-primary" onClick={() => navigate('/')}>
            ← Back to Dashboard
          </Button>
          <h1 className="mt-3" style={{ color: '#2c3e50', fontWeight: '700' }}>
            📊 The Importance of Safety Audits
          </h1>
          <p className="text-muted" style={{ fontSize: '1.1rem' }}>
            Understanding why regular safety audits are crucial for workplace protection and compliance
          </p>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col>
          <Card style={styles.mainCard}>
            <Card.Body className="text-center py-4">
              <h2 style={{ fontWeight: '800', marginBottom: '1rem' }}>
                "Safety audits are not just a compliance requirement - they are a strategic investment in your workforce"
              </h2>
              <p style={{ fontSize: '1.1rem', opacity: '0.9', margin: 0 }}>
                Regular safety assessments protect employees, reduce costs, and build a culture of safety excellence
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row className="g-4">
        {auditBenefits.map((benefit, index) => (
          <Col md={6} lg={4} key={index}>
            <Card 
              style={styles.benefitCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)';
              }}
            >
              <Card.Body style={{ padding: '2rem' }}>
                <h5 style={{ fontWeight: '700', marginBottom: '1rem', color: '#2c3e50' }}>
                  {benefit.title}
                </h5>
                <p style={{ color: '#6c757d', marginBottom: '1.5rem' }}>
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

      <Row className="mt-5">
        <Col>
          <Card style={styles.keyTakeawayCard}>
            <Card.Body className="text-center py-4">
              <h4 style={{ fontWeight: '700', marginBottom: '1rem' }}>
                🎯 Key Takeaway
              </h4>
              <p style={{ fontSize: '1.2rem', margin: 0 }}>
                Consistent safety auditing is the foundation of an effective workplace safety program. 
                It transforms reactive safety measures into proactive protection strategies.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default SafetyAudit;