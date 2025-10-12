import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

import Dashboard from './components/Dashboard';
import SafetyBot from './components/pages/SafetyBot';
import TrainingModules from './components/pages/TrainingModules'; 
import PPEDetection from './components/pages/PPEDetection';
import AccidentPredictions from './components/pages/AccidentPredictions';
import Navigation from './components/Navigation';
import SafetyReport from './components/pages/SafetyReport';
import SafetyAudit from './components/pages/SafetyAudit';
import EmergencyProtocol from './components/pages/EmergencyProtocol';
import TeamSafetyScore from './components/pages/TeamSafetyScore';
function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/safety-bot" element={<SafetyBot />} />
          <Route path="/ppe-detection" element={<PPEDetection />} />
          <Route path="/accident-predictions" element={<AccidentPredictions />} />
          <Route path="/training" element={<TrainingModules />} />
           <Route path="/safety-report" element={<SafetyReport />} />
        <Route path="/safety-audit" element={<SafetyAudit />} />
        <Route path="/emergency-protocol" element={<EmergencyProtocol />} />
        <Route path="/safety-score" element={<TeamSafetyScore />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;