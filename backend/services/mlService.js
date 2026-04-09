const axios = require('axios');

const ML_API_URL = 'http://127.0.0.1:8000/predict';

// Edge case detection logic (hybrid system)
const detectEdgeCase = (sensorData) => {
  const { speed_before, speed_after, impact, time_to_stop, jerk, location_type } = sensorData;

  // ✔ Phone fall detection
  if (impact < 2 && jerk > 5 && speed_before === 0) {
    return { isEdgeCase: true, type: 'phone_fall', confidence: 0.95 };
  }

  // ✔ Sudden braking (not accident)
  if (speed_before > 30 && speed_after < 10 && impact > 3 && impact < 6) {
    return { isEdgeCase: true, type: 'sudden_braking', confidence: 0.9 };
  }

  // ✔ Low-speed noise (parking lot)
  if (speed_before < 5 && impact < 3) {
    return { isEdgeCase: true, type: 'low_speed_noise', confidence: 0.85 };
  }

  // ✔ High-speed crash override (NO false negatives)
  if (speed_before > 80 && impact > 8) {
    return { isEdgeCase: false, override: 'high_speed_crash', severity: 'P1' };
  }

  return { isEdgeCase: false };
};

// Calculate severity based on impact and speed
const calculateSeverity = (prediction, probability, sensorData) => {
  if (!prediction) return null;

  const { speed_before, impact, location_type } = sensorData;
  const speed_score = location_type === 1 ? speed_before / 100 : speed_before / 50;
  const impact_score = impact / 10;
  const combined_score = (speed_score + impact_score) / 2;

  if (combined_score > 0.8 || speed_before > 80) return 'P1'; // Critical
  if (combined_score > 0.5 || speed_before > 50) return 'P2'; // High
  return 'P3'; // Medium
};

async function predictAccident(sensorData) {
  try {
    // Check edge cases first
    const edgeCase = detectEdgeCase(sensorData);

    // If it's an edge case that's NOT an accident, reject it
    if (edgeCase.isEdgeCase) {
      return {
        prediction: 0,
        probability: 0,
        accident: false,
        severity: null,
        reason: `Edge case detected: ${edgeCase.type}`,
        confidence: edgeCase.confidence,
      };
    }

    // If high-speed crash override, force accident
    if (edgeCase.override === 'high_speed_crash') {
      return {
        prediction: 1,
        probability: 0.99,
        accident: true,
        severity: edgeCase.severity,
        reason: 'High-speed crash override - CRITICAL',
        override: true,
      };
    }

    // Call ML API
    const response = await axios.post(ML_API_URL, sensorData, {
      timeout: 5000,
    });

    const { prediction, probability } = response.data;
    const severity = calculateSeverity(prediction, probability, sensorData);

    return {
      prediction,
      probability,
      accident: prediction === 1,
      severity: prediction === 1 ? severity : null,
      edgeCase: false,
      timestamp: new Date(),
    };
  } catch (error) {
    console.error('❌ ML Service Error:', error.message);

    // Fallback: Basic rule-based detection
    const { speed_before, speed_after, impact } = sensorData;
    const hasAccident = impact > 6 && speed_before > 40 && (speed_before - speed_after) > 30;

    return {
      prediction: hasAccident ? 1 : 0,
      probability: hasAccident ? 0.7 : 0.2,
      accident: hasAccident,
      severity: hasAccident ? 'P2' : null,
      fallback: true,
      error: error.message,
      timestamp: new Date(),
    };
  }
}

module.exports = { predictAccident, detectEdgeCase, calculateSeverity };
