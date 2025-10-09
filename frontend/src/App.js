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
        </Routes>
      </div>
    </Router>
  );
}

export default App;