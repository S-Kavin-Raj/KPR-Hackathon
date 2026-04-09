import React, { useState, useEffect } from 'react';
import '../styles/HospitalDashboard.css';

/**
 * HospitalAdminDashboard
 * - Live patient tracking
 * - Vitals monitoring
 * - Bed availability
 * - Incident to patient mapping
 * - Location tracking of incoming ambulances
 */
export const HospitalAdminDashboard = ({ hospitalId }) => {
  const [patients, setPatients] = useState([]);
  const [hospital, setHospital] = useState(null);
  const [incomingAmbulances, setIncomingAmbulances] = useState([]);

  // Fetch hospital data
  useEffect(() => {
    fetchHospitalData();
    const interval = setInterval(fetchHospitalData, 3000);
    return () => clearInterval(interval);
  }, [hospitalId]);

  const fetchHospitalData = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/hospital/${hospitalId}`);
      const data = await res.json();
      setHospital(data);
      setPatients(data.patients || []);
    } catch (error) {
      console.error('Failed to fetch hospital data:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      admitted: '#2196F3',
      in_treatment: '#ff9100',
      recovery: '#4caf50',
      discharged: '#999',
    };
    return colors[status] || '#666';
  };

  const getSeverityIcon = (severity) => {
    const icons = { P1: '🔴', P2: '🟠', P3: '🟡' };
    return icons[severity] || '⚪';
  };

  const updatePatientStatus = async (patientId, newStatus) => {
    try {
      await fetch(`http://localhost:5000/api/hospital/${hospitalId}/patient/${patientId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      fetchHospitalData();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const updatePatientVitals = async (patientId, vitals) => {
    try {
      await fetch(`http://localhost:5000/api/hospital/${hospitalId}/patient/${patientId}/vitals`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vitals),
      });
      fetchHospitalData();
    } catch (error) {
      console.error('Failed to update vitals:', error);
    }
  };

  return (
    <div className="hospital-dashboard">
      <div className="hospital-header">
        <h1>🏥 Hospital Admin Dashboard</h1>
        {hospital && (
          <div className="hospital-info">
            <span className="hospital-name">{hospital.name}</span>
            <div className="bed-status">
              <span className="bed-available">
                <strong>{hospital.beds_available}</strong> Beds Available
              </span>
              <span className="emergency-beds">
                <strong>{hospital.emergency_beds}</strong> Emergency Beds
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Incoming Ambulances */}
      <div className="ambulances-section">
        <h2>🚑 Incoming Ambulances</h2>
        <div className="ambulances-list">
          {incomingAmbulances.length === 0 ? (
            <div className="empty-notice">No ambulances en route</div>
          ) : (
            incomingAmbulances.map((ambul) => (
              <div key={ambul.id} className="ambulance-card">
                <div className="ambul-status">
                  <span className="status-indicator">🚨</span>
                  <span>{ambul.responder_name}</span>
                  <span className="eta">ETA: {ambul.eta} min</span>
                </div>
                <div className="ambul-patient">
                  {getSeverityIcon(ambul.severity)} {ambul.patient_name}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Patients List */}
      <div className="patients-section">
        <h2>👥 Current Patients ({patients.length})</h2>
        <div className="patients-table">
          <table>
            <thead>
              <tr>
                <th>Severity</th>
                <th>Patient Name</th>
                <th>Status</th>
                <th>Vitals</th>
                <th>HR</th>
                <th>O₂Sat</th>
                <th>Temp</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id} style={{ borderLeftColor: getStatusColor(patient.status) }}>
                  <td className="severity-cell">
                    <span className="severity-badge">{getSeverityIcon(patient.severity)} {patient.severity}</span>
                  </td>
                  <td className="patient-name">
                    <div>{patient.victim_name}</div>
                    <div className="incident-id">{patient.incident_id}</div>
                  </td>
                  <td>
                    <select
                      value={patient.status}
                      onChange={(e) => updatePatientStatus(patient.id, e.target.value)}
                      className="status-select"
                      style={{ borderColor: getStatusColor(patient.status) }}
                    >
                      <option value="admitted">Admitted</option>
                      <option value="in_treatment">In Treatment</option>
                      <option value="recovery">Recovery</option>
                      <option value="discharged">Discharged</option>
                    </select>
                  </td>
                  <td>
                    <div className="vitals-badge">{patient.vitals.updated_at ? '📊' : '⚪'}</div>
                  </td>
                  <td>
                    <input
                      type="number"
                      placeholder="HR"
                      onBlur={(e) => e.target.value && updatePatientVitals(patient.id, { heart_rate: parseInt(e.target.value) })}
                      className="vital-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      placeholder="%"
                      max="100"
                      onBlur={(e) => e.target.value && updatePatientVitals(patient.id, { oxygen_saturation: parseInt(e.target.value) })}
                      className="vital-input"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      placeholder="°C"
                      step="0.1"
                      onBlur={(e) => e.target.value && updatePatientVitals(patient.id, { temperature: parseFloat(e.target.value) })}
                      className="vital-input"
                    />
                  </td>
                  <td>
                    <button
                      className="view-patient-btn"
                      onClick={() => window.open(`/patient/${patient.id}`, '_blank')}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {patients.length === 0 && (
            <div className="empty-table">No patients currently admitted</div>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="stats-footer">
        <div className="stat-card">
          <span className="stat-number">{patients.filter((p) => p.status === 'in_treatment').length}</span>
          <span className="stat-name">In Treatment</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{patients.filter((p) => p.status === 'recovery').length}</span>
          <span className="stat-name">In Recovery</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{patients.filter((p) => p.severity === 'P1').length}</span>
          <span className="stat-name">Critical</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{hospital?.beds_available || 0}</span>
          <span className="stat-name">Beds Available</span>
        </div>
      </div>
    </div>
  );
};

export default HospitalAdminDashboard;
