import React, { useState, useEffect } from 'react';
import '../styles/Dashboard.css';

/**
 * CommandDashboard
 * Shows all active incidents with:
 * - Incident ID
 * - Severity level (P1/P2/P3)
 * - Status (Detected, Alert Sent, Responder Assigned)
 * - SLA Timer (countdown)
 * - Responder info
 * - Quick actions
 */
export const CommandDashboard = ({ incidents, responders, onSelectIncident }) => {
  const [slaTimers, setSlaTimers] = useState({});

  // Update SLA timers
  useEffect(() => {
    const interval = setInterval(() => {
      const timers = {};
      incidents.forEach((incident) => {
        const elapsed = Math.floor((Date.now() - new Date(incident.created_at)) / 1000);
        timers[incident.id] = Math.max(0, 300 - elapsed); // 5 min SLA
      });
      setSlaTimers(timers);
    }, 1000);

    return () => clearInterval(interval);
  }, [incidents]);

  const severityColor = (severity) => {
    const colors = { P1: '#ff1744', P2: '#ff9100', P3: '#ffd600' };
    return colors[severity] || '#999';
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const statusBadge = (status) => {
    const badges = {
      detected: { bg: '#2196F3', text: 'Detected' },
      alert_sent: { bg: '#ff9100', text: 'Alert Sent' },
      responder_assigned: { bg: '#4caf50', text: 'Responder Assigned' },
      at_hospital: { bg: '#9c27b0', text: 'At Hospital' },
    };
    return badges[status] || { bg: '#999', text: status };
  };

  return (
    <div className="command-dashboard">
      <div className="dashboard-header">
        <h1>🎯 Command Dashboard</h1>
        <div className="header-stats">
          <div className="stat">
            <span className="stat-value">{incidents.length}</span>
            <span className="stat-label">Active Incidents</span>
          </div>
          <div className="stat">
            <span className="stat-value">{responders.length}</span>
            <span className="stat-label">Responders Available</span>
          </div>
        </div>
      </div>

      <div className="incidents-grid">
        {incidents.length === 0 ? (
          <div className="empty-state">
            <p>🟢 No active incidents</p>
            <p>System is monitoring...</p>
          </div>
        ) : (
          incidents.map((incident) => (
            <div key={incident.id} className="incident-card">
              <div className="card-header">
                <div className="incident-id">{incident.id}</div>
                <div
                  className="severity-dot"
                  style={{ backgroundColor: severityColor(incident.severity) }}
                />
              </div>

              <div className="card-body">
                {/* Severity Badge */}
                <div className="severity-section">
                  <span className="severity-badge" style={{ backgroundColor: severityColor(incident.severity) }}>
                    {incident.severity}
                  </span>
                  {incident.severity === 'P1' && <span className="critical-badge">CRITICAL</span>}
                </div>

                {/* Incident Details */}
                <div className="detail-section">
                  <div className="detail-item">
                    <span className="detail-label">Status:</span>
                    <span
                      className="detail-status"
                      style={{ backgroundColor: statusBadge(incident.status).bg }}
                    >
                      {statusBadge(incident.status).text}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Location:</span>
                    <span className="detail-value">
                      {incident.location.lat.toFixed(4)}, {incident.location.lng.toFixed(4)}
                    </span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Impact:</span>
                    <span className="detail-value">{incident.sensor_data.impact.toFixed(2)}G</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">Speed:</span>
                    <span className="detail-value">{incident.sensor_data.speed_before.toFixed(1)} km/h</span>
                  </div>

                  <div className="detail-item">
                    <span className="detail-label">ML Confidence:</span>
                    <span className="detail-value">{(incident.ml_confidence * 100).toFixed(1)}%</span>
                  </div>
                </div>

                {/* SLA Timer */}
                <div className="sla-section">
                  <div className="sla-label">SLA Response Time</div>
                  <div
                    className={`sla-timer ${slaTimers[incident.id] < 60 ? 'critical' : ''}`}
                  >
                    {formatTime(slaTimers[incident.id] || 0)}
                  </div>
                </div>

                {/* Responder Info */}
                {incident.responder_assigned && (
                  <div className="responder-section">
                    <div className="responder-label">Assigned to:</div>
                    <div className="responder-info">
                      <span className="responder-id">{incident.responder_assigned}</span>
                    </div>
                  </div>
                )}

                {/* User Confirmation Status */}
                {incident.user_confirmed && (
                  <div className="confirmation-badge" style={{ backgroundColor: '#4caf50' }}>
                    ✓ User Confirmed Safe
                  </div>
                )}
                {incident.auto_alert_triggered && (
                  <div className="confirmation-badge" style={{ backgroundColor: '#ff9100' }}>
                    🔔 Auto Alert Triggered
                  </div>
                )}
              </div>

              <div className="card-footer">
                <button
                  className="action-btn view-btn"
                  onClick={() => onSelectIncident(incident)}
                >
                  View Details
                </button>
                {!incident.responder_assigned && (
                  <button className="action-btn assign-btn">
                    Assign Responder
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommandDashboard;
