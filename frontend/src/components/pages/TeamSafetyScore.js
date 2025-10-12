import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

const TeamSafetyScore = () => {
  const navigate = useNavigate();

  const scoreBenefits = [
    {
      icon: "📊",
      title: "Performance Visibility",
      description: "Safety scores provide clear, measurable insights into team safety performance and compliance levels",
      impact: "Increases safety awareness by 70%"
    },
    {
      icon: "🎯",
      title: "Goal Setting",
      description: "Quantifiable safety metrics enable setting clear targets and tracking progress toward safety objectives",
      impact: "Improves goal achievement by 65%"
    },
    {
      icon: "🔄",
      title: "Continuous Improvement",
      description: "Regular scoring identifies areas for improvement and drives ongoing safety enhancements",
      impact: "Drives year-over-year safety improvements"
    },
    {
      icon: "👥",
      title: "Team Accountability",
      description: "Transparent scoring fosters team responsibility and collective commitment to safety standards",
      impact: "Enhances team accountability by 80%"
    },
    {
      icon: "🏆",
      title: "Recognition Culture",
      description: "Safety scoring enables recognition of high-performing teams and promotes positive safety competition",
      impact: "Boosts safety morale and engagement"
    },
    {
      icon: "📈",
      title: "Trend Analysis",
      description: "Historical safety scores reveal patterns and help predict future safety performance",
      impact: "Enables proactive safety interventions"
    }
  ];

  const scoringPrinciples = [
    {
      principle: "Fair Assessment",
      description: "Objective metrics ensure every team is evaluated consistently and transparently",
      icon: "⚖️"
    },
    {
      principle: "Multi-dimensional",
      description: "Comprehensive scoring considers various safety aspects beyond just incident rates",
      icon: "🔍"
    },
    {
      principle: "Actionable Insights",
      description: "Scores provide clear direction for improvement and targeted safety interventions",
      icon: "💡"
    },
    {
      principle: "Motivational Tool",
      description: "Positive scoring systems encourage teams to excel in safety performance",
      icon: "🚀"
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
            <div style={{ fontSize: '5rem', marginBottom: '1.5rem' }}>⭐</div>
            <h1 style={{ 
              fontWeight: '800', 
              marginBottom: '1rem',
              color: '#2c3e50',
              fontSize: '3rem'
            }}>
              Team Safety Scoring
            </h1>
            <p style={{ 
              fontSize: '1.3rem', 
              color: '#6c757d',
              marginBottom: '2rem',
              lineHeight: '1.6'
            }}>
              Understanding how safety scoring drives performance, accountability, and continuous improvement across teams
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
              📈 Performance Driven Safety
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
            Core Scoring Principles
          </h2>
          <Row className="g-4">
            {scoringPrinciples.map((principle, index) => (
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
        {scoreBenefits.map((benefit, index) => (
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

      {/* Importance Section */}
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
                The Power of Safety Scoring
              </h3>
              <p style={{ 
                color: '#6c757d',
                fontSize: '1.1rem',
                lineHeight: '1.7',
                marginBottom: '2rem'
              }}>
                Team safety scoring transforms abstract safety concepts into measurable, actionable data. 
                It creates a framework for continuous improvement, fosters healthy competition, and provides 
                clear evidence of safety program effectiveness to stakeholders and team members alike.
              </p>
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '2rem',
                flexWrap: 'wrap'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📊</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Measurable Results</small>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>👥</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Team Engagement</small>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔄</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Continuous Growth</small>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🏆</div>
                  <small style={{ color: '#6c757d', fontWeight: '600' }}>Performance Culture</small>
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
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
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
              Ready to Implement Effective Safety Scoring?
            </h3>
            <p style={{ 
              opacity: '0.9',
              marginBottom: '2rem',
              fontSize: '1.1rem'
            }}>
              Transform your safety culture with data-driven performance metrics and continuous improvement frameworks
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
              Explore Safety Features
            </Button>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default TeamSafetyScore;