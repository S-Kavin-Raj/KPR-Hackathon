/**
 * ResqAI Sensor Simulation Engine
 * Simulates real vehicle sensor data for accident detection
 */

export const sensorSimulationModes = {
  NORMAL_DRIVING: 'normal_driving',
  SUDDEN_BRAKING: 'sudden_braking',
  PHONE_FALL: 'phone_fall',
  LOW_SPEED_COLLISION: 'low_speed_collision',
  MEDIUM_IMPACT: 'medium_impact',
  HIGH_SPEED_CRASH: 'high_speed_crash',
  HIGHWAY_CRASH: 'highway_crash',
};

/**
 * Base sensor data generator
 */
export const generateBaseSensorData = (location_type = 0) => {
  return {
    speed_before: 0,
    speed_after: 0,
    impact: 0,
    time_to_stop: 0,
    jerk: 0,
    location_type, // 0 = city, 1 = highway
    location: {
      lat: 40.7128 + (Math.random() - 0.5) * 0.1,
      lng: -74.006 + (Math.random() - 0.5) * 0.1,
    },
    timestamp: new Date(),
  };
};

/**
 * Simulate different accident scenarios
 */
export const simulateAccidentScenario = (scenario) => {
  const base = generateBaseSensorData();

  switch (scenario) {
    case sensorSimulationModes.NORMAL_DRIVING:
      return {
        ...base,
        speed_before: 30 + Math.random() * 20,
        speed_after: 25 + Math.random() * 20,
        impact: Math.random() * 1,
        jerk: Math.random() * 2,
        time_to_stop: 0,
      };

    case sensorSimulationModes.SUDDEN_BRAKING:
      return {
        ...base,
        speed_before: 50 + Math.random() * 10,
        speed_after: 5 + Math.random() * 5,
        impact: 4 + Math.random() * 2,
        jerk: 3 + Math.random() * 2,
        time_to_stop: 2 + Math.random() * 2,
        location_type: 0,
      };

    case sensorSimulationModes.PHONE_FALL:
      return {
        ...base,
        speed_before: 0,
        speed_after: 0,
        impact: 1.5 + Math.random() * 1,
        jerk: 6 + Math.random() * 3,
        time_to_stop: 0,
      };

    case sensorSimulationModes.LOW_SPEED_COLLISION:
      return {
        ...base,
        speed_before: 10 + Math.random() * 10,
        speed_after: 0 + Math.random() * 2,
        impact: 3 + Math.random() * 2,
        jerk: 2 + Math.random() * 1,
        time_to_stop: 0.5,
        location_type: 0,
      };

    case sensorSimulationModes.MEDIUM_IMPACT:
      return {
        ...base,
        speed_before: 40 + Math.random() * 20,
        speed_after: 5 + Math.random() * 10,
        impact: 6 + Math.random() * 3,
        jerk: 4 + Math.random() * 3,
        time_to_stop: 1.5 + Math.random() * 1.5,
        location_type: 0,
      };

    case sensorSimulationModes.HIGH_SPEED_CRASH:
      return {
        ...base,
        speed_before: 80 + Math.random() * 40,
        speed_after: 0 + Math.random() * 5,
        impact: 9 + Math.random() * 2,
        jerk: 8 + Math.random() * 3,
        time_to_stop: 3 + Math.random() * 2,
        location_type: 1, // highway
      };

    case sensorSimulationModes.HIGHWAY_CRASH:
      return {
        ...base,
        speed_before: 100 + Math.random() * 30,
        speed_after: 10 + Math.random() * 20,
        impact: 8 + Math.random() * 3,
        jerk: 7 + Math.random() * 3,
        time_to_stop: 4 + Math.random() * 2,
        location_type: 1,
      };

    default:
      return base;
  }
};

/**
 * Continuous sensor data stream generator
 * Updates sensor data realistically based on current state
 */
export class SensorDataStream {
  constructor(initialScenario = sensorSimulationModes.NORMAL_DRIVING) {
    this.currentScenario = initialScenario;
    this.isMonitoring = false;
    this.updateInterval = null;
  }

  startMonitoring(callback, interval = 500) {
    if (this.isMonitoring) return;

    this.isMonitoring = true;
    this.updateInterval = setInterval(() => {
      const data = this.generateNextFrame();
      callback(data);
    }, interval);
  }

  stopMonitoring() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    this.isMonitoring = false;
  }

  generateNextFrame() {
    const data = simulateAccidentScenario(this.currentScenario);
    data.timestamp = new Date();
    return data;
  }

  setScenario(scenario) {
    this.currentScenario = scenario;
  }

  getCurrentScenario() {
    return this.currentScenario;
  }
}

/**
 * Batch test generator - creates multiple scenarios for testing
 */
export const generateBatchTestScenarios = () => {
  return [
    {
      name: 'Normal City Driving',
      scenario: sensorSimulationModes.NORMAL_DRIVING,
      expectedResult: 'No accident',
    },
    {
      name: 'Sudden Braking (False Positive Test)',
      scenario: sensorSimulationModes.SUDDEN_BRAKING,
      expectedResult: 'No accident (edge case)',
    },
    {
      name: 'Phone Fall (False Positive Test)',
      scenario: sensorSimulationModes.PHONE_FALL,
      expectedResult: 'No accident (edge case)',
    },
    {
      name: 'Low Speed Collision',
      scenario: sensorSimulationModes.LOW_SPEED_COLLISION,
      expectedResult: 'Accident (P3)',
    },
    {
      name: 'Medium Impact Crash',
      scenario: sensorSimulationModes.MEDIUM_IMPACT,
      expectedResult: 'Accident (P2)',
    },
    {
      name: 'High Speed Crash (CRITICAL)',
      scenario: sensorSimulationModes.HIGH_SPEED_CRASH,
      expectedResult: 'Accident (P1)',
    },
    {
      name: 'Highway Collision',
      scenario: sensorSimulationModes.HIGHWAY_CRASH,
      expectedResult: 'Accident (P1)',
    },
  ];
};
