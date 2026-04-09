import React, { useState, useEffect, useRef } from 'react';
import { simulateAccidentScenario, sensorSimulationModes } from '../../utils/sensorSimulation';
import AccidentAlert from '../../components/AccidentAlert';
import MapComponent from '../../components/Map';
import CommandDashboard from '../../components/CommandDashboard';
import '../../styles/VictimDashboard.css';

/**
 * VictimDashboard Component
 * Main demo application that simulates accident detection flow
 * - Sensor data simulation
 * - ML prediction API calls
 * - Full-screen alert with hold-to-confirm
 * - Live incident tracking
 * - Map integration
 * - Command dashboard
 */
const VictimDashboard = () => {
  const [currentLocation, setCurrentLocation] = useState({ lat: 40.7128, lng: -74.006 });
  const [activeIncident, setActiveIncident] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [responders, setResponders] = useState([]);
  const [selectedScenario, setSelectedScenario] = useState(sensorSimulationModes.NORMAL_DRIVING);
  const [isSimulating, setIsSimulating] = useState(false);
  const [lastSensorData, setLastSensorData] = useState(null);
  const simulationIntervalRef = useRef(null);

  // Get user's real location (if available)
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      });
    }
  }, []);

  // Listen to real-time updates
  useEffect(() => {
    const checkIncidents = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/incidents');
        const data = await res.json();
        setIncidents(data);
      } catch (error) {
        console.error('Failed to fetch incidents:', error);
      }
    };

    const interval = setInterval(checkIncidents, 2000);
    return () => clearInterval(interval);
  }, []);

  // Simulate sensor data and call ML API
  const simulateAccident = async (scenario, times = 1) => {
    if (isSimulating) return;

    setIsSimulating(true);

    for (let i = 0; i < times; i++) {
      const sensorData = simulateAccidentScenario(scenario);
      sensorData.location = currentLocation;
      setLastSensorData(sensorData);

      try {
        console.log('📡 Sending sensor data to ML API:', sensorData);
        const response = await fetch('http://localhost:5000/api/incidents/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sensorData),
        });

        const result = await response.json();
        console.log('🤖 ML Prediction:', result);

        if (result.accident) {
          setActiveIncident(result.incident);
          console.log('🚨 ACCIDENT DETECTED!', result);
        }
      } catch (error) {
        console.error('❌ API Error:', error);
      }

      if (i < times - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    setIsSimulating(false);
  };

  // Start continuous monitoring
  const startMonitoring = () => {
    if (simulationIntervalRef.current) return;

    setIsSimulating(true);
    console.log('🚗 Starting continuous monitoring...');

    simulationIntervalRef.current = setInterval(async () => {
      const sensorData = simulateAccidentScenario(selectedScenario);
      sensorData.location = currentLocation;
      setLastSensorData(sensorData);

      try {
        const response = await fetch('http://localhost:5000/api/incidents/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sensorData),
        });

        const result = await response.json();
        if (result.accident) {
          setActiveIncident(result.incident);
          stopMonitoring(); // Stop on accident
        }
      } catch (error) {
        console.error('API Error:', error);
      }
    }, 2000); // Update every 2 seconds
  };

  // Stop continuous monitoring
  const stopMonitoring = () => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
    setIsSimulating(false);
  };

  // Handle alert dismissal
  const handleAlertDismiss = (isSafe) => {
    setActiveIncident(null);
    console.log(isSafe ? '✅ User confirmed safe' : '🔔 Auto alert triggered');
  };

  // Demo scenarios
  const scenarios = [
    { label: 'Normal Driving', value: sensorSimulationModes.NORMAL_DRIVING, test: false },
    { label: 'Sudden Braking (False Positive Test)', value: sensorSimulationModes.SUDDEN_BRAKING, test: true },
    { label: 'Phone Fall (False Positive Test)', value: sensorSimulationModes.PHONE_FALL, test: true },
    { label:' Low Speed Collision', value: sensorSimulationModes.LOW_SPEED_COLLISION, severity: 'P3' },
    { label: 'Medium Impact', value: sensorSimulationModes.MEDIUM_IMPACT, severity: 'P2' },
    { label: 'High Speed Crash (P1)', value: sensorSimulationModes.HIGH_SPEED_CRASH, severity: 'P1' },
    { label: 'Highway Collision', value: sensorSimulationModes.HIGHWAY_CRASH, severity: 'P1' },
  ];

  return (
    <div className="victim-dashboard">
      {/* Show alert if accident detected */}
      {activeIncident && (
        <AccidentAlert
          incident={activeIncident}
          onDismiss={handleAlertDismiss}
          onAutoAlert={() => console.log('Auto alert triggered')}
        />
      )}

      <div className="dashboard-layout">
        {/* Left Sidebar - Simulation Controls */}
        <div className="sidebar">
          <div className="control-panel">
            <h2>🎮 Demo Control Panel</h2>

            {/* Current Location */}
            <div className="control-group">
              <label>📍 Your Location</label>
              <div className="location-display">
                <span>{currentLocation.lat.toFixed(4)}</span>
                <span>{currentLocation.lng.toFixed(4)}</span>
              </div>
            </div>

            {/* Scenario Selection */}
            <div className="control-group">
              <label>Select Scenario:</label>
              <select
                value={selectedScenario}
                onChange={(e) => setSelectedScenario(e.target.value)}
                className="scenario-select"
              >
                {scenarios.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="control-group">
              <button
                className={`demo-btn simulate-btn ${isSimulating ? 'loading' : ''}`}
                onClick={() => simulateAccident(selectedScenario, 1)}
                disabled={isSimulating || activeIncident}
              >
                {isSimulating ? '⏳ Simulating...' : '🎬 Simulate Accident'}
              </button>

              <button
                className={`demo-btn monitor-btn ${isSimulating ? 'active' : ''}`}
                onClick={() => (isSimulating ? stopMonitoring() : startMonitoring())}
              >
                {isSimulating ? '⏹️ Stop Monitoring' : '▶️ Start Monitoring'}
              </button>
            </div>

            {/* Last Sensor Data */}
            {lastSensorData && (
              <div className="sensor-data">
                <h4>📊 Last Sensor Data</h4>
                <div className="data-row">
                  <span>Speed:</span>
                  <span>{lastSensorData.speed_before.toFixed(1)} km/h</span>
                </div>
                <div className="data-row">
                  <span>Impact:</span>
                  <span>{lastSensorData.impact.toFixed(2)}G</span>
                </div>
                <div className="data-row">
                  <span>Jerk:</span>
                  <span>{lastSensorData.jerk.toFixed(2)}</span>
                </div>
                <div className="data-row">
                  <span>Type:</span>
                  <span>{lastSensorData.location_type === 0 ? 'City' : 'Highway'}</span>
                </div>
              </div>
            )}

            {/* Active Incident Count */}
            {incidents.length > 0 && (
              <div className="incident-badge">
                🚨 {incidents.length} Active Incident{incidents.length !== 1 ? 's' : ''}
              </div>
            )}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="main-content">
          {/* Map View */}
          <div className="map-section">
            <MapComponent
              currentLocation={currentLocation}
              incidents={incidents}
              hospitals={[
                { id: 'HOSP-001', name: 'City Medical', lat: 40.7580, lng: -73.9855 },
                { id: 'HOSP-002', name: 'Central Hospital', lat: 40.7489, lng: -73.9680 },
              ]}
              police={[{ id: 'POLICE-001', name: 'Central PD', lat: 40.7614, lng: -73.9776 }]}
            />
          </div>

          {/* Command Dashboard */}
          <div className="dashboard-section">
            <CommandDashboard
              incidents={incidents}
              responders={responders}
              onSelectIncident={(incident) => setActiveIncident(incident)}
            />
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="dashboard-footer">
        <p>
          🔗 <strong>Backend API</strong>: http://localhost:5000/api | 
          <strong>ML Service</strong>: http://127.0.0.1:8000
        </p>
        <p>✅ All systems operational. Ready for demonstration.</p>
      </div>
    </div>
  );
};

export default VictimDashboard;
