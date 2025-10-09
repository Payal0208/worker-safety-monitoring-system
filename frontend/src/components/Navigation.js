import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useLocation } from 'react-router-dom';

const Navigation = () => {
  const location = useLocation();

  const styles = {
    navbar: {
      backgroundColor: '#343a40',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
      borderBottom: '3px solid #007bff',
      padding: '0.5rem 0'
    },
    brand: {
      fontWeight: '700',
      fontSize: '1.5rem',
      color: '#fff',
      textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)',
      marginRight: '2rem'
    },
    navLink: {
      fontWeight: '500',
      margin: '0 8px',
      padding: '8px 16px !important',
      borderRadius: '6px',
      transition: 'all 0.3s ease',
      color: '#fff !important'
    },
    activeNavLink: {
      backgroundColor: '#007bff',
      color: '#fff !important',
      fontWeight: '600'
    },
    navLinkHover: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      transform: 'translateY(-1px)'
    },
    dashboardContainer: {
      marginLeft: '40px',
      marginRight: '20px',
      padding: '30px',
      minHeight: 'calc(100vh - 76px)',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
    },
    dashboardContent: {
      background: 'white',
      borderRadius: '12px',
      padding: '30px',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
      marginTop: '20px'
    },
    mainContent: {
      marginLeft: '30px',
      marginRight: '30px',
      paddingTop: '30px'
    }
  };

  // Helper function to merge styles
  const mergeStyles = (baseStyle, additionalStyle) => ({
    ...baseStyle,
    ...additionalStyle
  });

  return (
    <>
      <Navbar 
        bg="dark" 
        variant="dark" 
        expand="lg" 
        sticky="top" 
        style={styles.navbar}
      >
        <Container>
          <Navbar.Brand href="/" style={styles.brand}>
            ⛑️ Workplace Safety
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto" activeKey={location.pathname}>
              <LinkContainer to="/">
                <Nav.Link 
                  style={mergeStyles(
                    styles.navLink, 
                    location.pathname === '/' ? styles.activeNavLink : {}
                  )}
                  onMouseEnter={(e) => {
                    if (location.pathname !== '/') {
                      e.target.style.backgroundColor = styles.navLinkHover.backgroundColor;
                      e.target.style.transform = styles.navLinkHover.transform;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (location.pathname !== '/') {
                      e.target.style.backgroundColor = styles.navLink.backgroundColor;
                      e.target.style.transform = 'none';
                    }
                  }}
                >
                  Dashboard
                </Nav.Link>
              </LinkContainer>
              <LinkContainer to="/safety-bot">
                <Nav.Link 
                  style={mergeStyles(
                    styles.navLink, 
                    location.pathname === '/safety-bot' ? styles.activeNavLink : {}
                  )}
                  onMouseEnter={(e) => {
                    if (location.pathname !== '/safety-bot') {
                      e.target.style.backgroundColor = styles.navLinkHover.backgroundColor;
                      e.target.style.transform = styles.navLinkHover.transform;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (location.pathname !== '/safety-bot') {
                      e.target.style.backgroundColor = styles.navLink.backgroundColor;
                      e.target.style.transform = 'none';
                    }
                  }}
                >
                  Safety Bot
                </Nav.Link>
              </LinkContainer>
              <LinkContainer to="/training">
                <Nav.Link 
                  style={mergeStyles(
                    styles.navLink, 
                    location.pathname === '/training' ? styles.activeNavLink : {}
                  )}
                  onMouseEnter={(e) => {
                    if (location.pathname !== '/training') {
                      e.target.style.backgroundColor = styles.navLinkHover.backgroundColor;
                      e.target.style.transform = styles.navLinkHover.transform;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (location.pathname !== '/training') {
                      e.target.style.backgroundColor = styles.navLink.backgroundColor;
                      e.target.style.transform = 'none';
                    }
                  }}
                >
                  AI Training
                </Nav.Link>
              </LinkContainer>
              <LinkContainer to="/ppe-detection">
                <Nav.Link 
                  style={mergeStyles(
                    styles.navLink, 
                    location.pathname === '/ppe-detection' ? styles.activeNavLink : {}
                  )}
                  onMouseEnter={(e) => {
                    if (location.pathname !== '/ppe-detection') {
                      e.target.style.backgroundColor = styles.navLinkHover.backgroundColor;
                      e.target.style.transform = styles.navLinkHover.transform;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (location.pathname !== '/ppe-detection') {
                      e.target.style.backgroundColor = styles.navLink.backgroundColor;
                      e.target.style.transform = 'none';
                    }
                  }}
                >
                  PPE Detection
                </Nav.Link>
              </LinkContainer>
              <LinkContainer to="/accident-predictions">
                <Nav.Link 
                  style={mergeStyles(
                    styles.navLink, 
                    location.pathname === '/accident-predictions' ? styles.activeNavLink : {}
                  )}
                  onMouseEnter={(e) => {
                    if (location.pathname !== '/accident-predictions') {
                      e.target.style.backgroundColor = styles.navLinkHover.backgroundColor;
                      e.target.style.transform = styles.navLinkHover.transform;
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (location.pathname !== '/accident-predictions') {
                      e.target.style.backgroundColor = styles.navLink.backgroundColor;
                      e.target.style.transform = 'none';
                    }
                  }}
                >
                  Accident Predictions
                </Nav.Link>
              </LinkContainer>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Dashboard Layout Wrapper - Use this in your Dashboard component */}
      {/* 
      <div style={styles.dashboardContainer}>
        <div style={styles.dashboardContent}>
          Your dashboard content goes here
        </div>
      </div>
      */}
    </>
  );
};

// Export the styles so they can be used in other components
export const navigationStyles = {
  dashboardContainer: {
    marginLeft: '40px',
    marginRight: '20px',
    padding: '30px',
    minHeight: 'calc(100vh - 76px)',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
  },
  dashboardContent: {
    background: 'white',
    borderRadius: '12px',
    padding: '30px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
    marginTop: '20px'
  },
  mainContent: {
    marginLeft: '30px',
    marginRight: '30px',
    paddingTop: '30px'
  }
};

export default Navigation;