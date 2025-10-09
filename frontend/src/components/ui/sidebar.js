import React from 'react';

export const Sidebar = ({ currentRole = 'safety-manager' }) => {
  return (
    <div className="w-64 bg-gray-900 text-white p-4">
      <div className="flex items-center space-x-3 mb-8">
        <div className="p-2 bg-blue-500 rounded-lg">
          <span className="text-white">⛑️</span>
        </div>
        <div>
          <h2 className="font-bold">Safety Monitor</h2>
          <p className="text-sm text-gray-400 capitalize">{currentRole}</p>
        </div>
      </div>
      
      <nav className="space-y-2">
        <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Main</div>
        
        <a href="/" className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800">
          <span>📊</span>
          <span>Dashboard</span>
        </a>
        
        <a href="/safetybot" className="flex items-center space-x-2 p-2 rounded-lg bg-gray-800">
          <span>🤖</span>
          <span>Safety Bot</span>
        </a>
        
        <a href="/training" className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800">
          <span>📚</span>
          <span>Training</span>
        </a>
        
        <div className="text-xs text-gray-400 uppercase tracking-wider mb-2 mt-6">Monitoring</div>
        
        <a href="/ppe-detection" className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800">
          <span>⛑️</span>
          <span>PPE Detection</span>
        </a>
        
        <a href="/accident-predictions" className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800">
          <span>⚠️</span>
          <span>Accident Predictions</span>
        </a>
      </nav>
      
      <div className="mt-8 pt-4 border-t border-gray-700">
        <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Account</div>
        
        <a href="/profile" className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800">
          <span>👤</span>
          <span>Profile</span>
        </a>
        
        <a href="/settings" className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800">
          <span>⚙️</span>
          <span>Settings</span>
        </a>
        
        <a href="/logout" className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800">
          <span>🚪</span>
          <span>Logout</span>
        </a>
      </div>
    </div>
  );
};