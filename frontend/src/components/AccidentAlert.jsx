import React, { useState, useEffect, useRef } from 'react';
import '../styles/AccidentAlert.css';

/**
 * AccidentAlert Component
 * Full-screen alert with hold-to-confirm button
 * - User must HOLD for 2 seconds to confirm they are SAFE
 * - Auto alert triggered after 20-30 seconds of inactivity
 * - Shows incident details and SLA timer
 */
export const AccidentAlert = ({ incident, onDismiss, onAutoAlert }) => {
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [autoAlertCountdown, setAutoAlertCountdown] = useState(30);
  const [autoAlertTriggered, setAutoAlertTriggered] = useState(false);
  const holdStartTimeRef = useRef(null);
  const holdIntervalRef = useRef(null);
  const autoAlertIntervalRef = useRef(null);

  const HOLD_DURATION = 2000; // 2 seconds
  const AUTO_ALERT_DELAY = 30000; // 30 seconds

  // Handle hold button press
  const handleHoldStart = () => {
    setIsHolding(true);
    holdStartTimeRef.current = Date.now();
    setHoldProgress(0);

    holdIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - holdStartTimeRef.current;
      const progress = Math.min((elapsed / HOLD_DURATION) * 100, 100);
      setHoldProgress(progress);

      if (elapsed >= HOLD_DURATION) {
        // Successfully held for 2 seconds
        clearInterval(holdIntervalRef.current);
        handleConfirmSafe();
      }
    }, 50);
  };

  // Handle hold button release
  const handleHoldEnd = () => {
    setIsHolding(false);
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
    }

    if (holdProgress < 100) {
      // Released early - reset
      setHoldProgress(0);
    }
  };

  // User confirmed they are safe
  const handleConfirmSafe = () => {
    clearInterval(holdIntervalRef.current);
    clearInterval(autoAlertIntervalRef.current);
    setIsHolding(false);

    // Send confirmation to backend
    fetch(`http://localhost:5000/api/incidents/${incident.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_confirmed_safe: true }),
    }).catch(console.error);

    onDismiss(true);
  };

  // Auto alert mechanism
  useEffect(() => {
    autoAlertIntervalRef.current = setInterval(() => {
      setAutoAlertCountdown((prev) => {
        if (prev <= 1) {
          // Trigger auto alert
          clearInterval(autoAlertIntervalRef.current);
          setAutoAlertTriggered(true);

          // Notify backend
          fetch(`http://localhost:5000/api/incidents/${incident.id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ auto_alert_triggered: true }),
          }).catch(console.error);

          if (onAutoAlert) onAutoAlert();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(autoAlertIntervalRef.current);
  }, [incident, onAutoAlert]);

  const severityColors = {
    P1: '#ff1744',
    P2: '#ff9100',
    P3: '#ffd600',
  };

  const severityTexts = {
    P1: 'CRITICAL - EMERGENCY',
    P2: 'HIGH - URGENT',
    P3: 'MEDIUM - ALERT',
  };

  return (
    <div className="accident-alert-overlay">
      <div className="accident-alert-container">
        {/* Background pulse */}
        <div
          className="alert-background-pulse"
          style={{ borderColor: severityColors[incident.severity] }}
        />

        {/* Top warning header */}
        <div className="alert-header">
          <div className="alert-icon">⚠️</div>
          <h1 className="alert-title">ACCIDENT DETECTED</h1>
        </div>

        {/* Severity indicator */}
        <div className="severity-badge" style={{ backgroundColor: severityColors[incident.severity] }}>
          <span className="severity-level">{incident.severity}</span>
          <span className="severity-text">{severityTexts[incident.severity]}</span>
        </div>

        {/* Incident details */}
        <div className="incident-details">
          <div className="detail-row">
            <span className="detail-label">Incident ID:</span>
            <span className="detail-value">{incident.id}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Location:</span>
            <span className="detail-value">
              {incident.location.lat.toFixed(4)}, {incident.location.lng.toFixed(4)}
            </span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Impact Force:</span>
            <span className="detail-value">{incident.sensor_data.impact.toFixed(2)}G</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Speed Before:</span>
            <span className="detail-value">{incident.sensor_data.speed_before.toFixed(1)} km/h</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">ML Confidence:</span>
            <span className="detail-value">{(incident.ml_confidence * 100).toFixed(1)}%</span>
          </div>
        </div>

        {/* Status messages */}
        <div className="status-section">
          {autoAlertTriggered ? (
            <div className="auto-alert-triggered">
              <h2>🚨 AUTO ALERT TRIGGERED</h2>
              <p>Emergency services have been notified. Stay safe.</p>
            </div>
          ) : (
            <>
              <h2 className="instruction-title">HOLD TO CONFIRM YOU ARE SAFE</h2>
              <p className="instruction-subtitle">Hold the button for 2 seconds</p>
              <p className="instruction-note">Auto alert in: {autoAlertCountdown}s</p>
            </>
          )}
        </div>

        {/* Hold-to-confirm button */}
        {!autoAlertTriggered && (
          <div className="hold-button-container">
            <button
              className={`hold-button ${isHolding ? 'holding' : ''}`}
              onMouseDown={handleHoldStart}
              onMouseUp={handleHoldEnd}
              onMouseLeave={handleHoldEnd}
              onTouchStart={handleHoldStart}
              onTouchEnd={handleHoldEnd}
            >
              <div className="hold-progress" style={{ width: `${holdProgress}%` }} />
              <span className="hold-text">
                {holdProgress === 0
                  ? 'HOLD TO CONFIRM SAFE'
                  : holdProgress === 100
                    ? 'ConfirmedConfirmed'
                    : `${Math.round(holdProgress)}%`}
              </span>
            </button>
          </div>
        )}

        {/* Emergency info footer */}
        <div className="alert-footer">
          <p className="emergency-text">
            🚑 Emergency services have been notified of your location
          </p>
          <p className="info-text">Responder ETA: Calculating...</p>
        </div>

        {/* Quick escape button (for demo) */}
        {autoAlertTriggered && (
          <button className="demo-close-btn" onClick={() => onDismiss(false)}>
            Close Demo (Not for Real)
          </button>
        )}
      </div>
    </div>
  );
};

export default AccidentAlert;
