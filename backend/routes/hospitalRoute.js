const express = require('express');

const router = express.Router();

// In-memory hospital storage
const hospitals = new Map();
const patients = new Map();

// Mock hospitals
function initializeHospitals() {
  if (hospitals.size === 0) {
    hospitals.set('HOSP-001', {
      id: 'HOSP-001',
      name: 'City Medical Center',
      lat: 40.7128,
      lng: -74.006,
      beds_available: 15,
      emergency_beds: 5,
      contact: '+1-555-0111',
    });

    hospitals.set('HOSP-002', {
      id: 'HOSP-002',
      name: 'Central Hospital',
      lat: 40.758,
      lng: -73.9855,
      beds_available: 8,
      emergency_beds: 3,
      contact: '+1-555-0222',
    });
  }
}

// Get all hospitals
router.get('/list', (req, res) => {
  initializeHospitals();
  const hospitalList = Array.from(hospitals.values());
  res.json(hospitalList);
});

// Get hospital details
router.get('/:id', (req, res) => {
  initializeHospitals();
  const hospital = hospitals.get(req.params.id);

  if (!hospital) {
    return res.status(404).json({ error: 'Hospital not found' });
  }

  const hospitalPatients = Array.from(patients.values()).filter(
    (p) => p.hospital_id === req.params.id
  );

  res.json({
    ...hospital,
    patients: hospitalPatients,
    total_patients: hospitalPatients.length,
  });
});

// Admit patient from incident
router.post('/:id/admit-patient', (req, res) => {
  try {
    initializeHospitals();
    const hospital = hospitals.get(req.params.id);

    if (!hospital) {
      return res.status(404).json({ error: 'Hospital not found' });
    }

    const { incident_id, victim_name, victim_phone, severity, injuries, responder_id } =
      req.body;

    const patientId = `PAT-${Date.now()}`;
    const patient = {
      id: patientId,
      incident_id,
      hospital_id: req.params.id,
      victim_name: victim_name || 'Unknown',
      victim_phone,
      severity,
      injuries: injuries || ['Unknown'],
      responder_id,
      status: 'admitted', // admitted, in_treatment, recovery, discharged
      admitted_at: new Date(),
      location: { lat: hospital.lat, lng: hospital.lng },
      vitals: {
        heart_rate: null,
        blood_pressure: null,
        temperature: null,
        oxygen_saturation: null,
      },
    };

    patients.set(patientId, patient);

    // Update hospital bed availability
    hospital.beds_available = Math.max(0, hospital.beds_available - 1);
    if (severity === 'P1') {
      hospital.emergency_beds = Math.max(0, hospital.emergency_beds - 1);
    }

    hospitals.set(req.params.id, hospital);

    // Update incident with hospital assignment
    if (global.incidents.has(incident_id)) {
      const incident = global.incidents.get(incident_id);
      incident.hospital_assigned = req.params.id;
      incident.status = 'at_hospital';
      global.incidents.set(incident_id, incident);
    }

    // Broadcast
    const io = req.app.get('io');
    io.emit('patient_admitted', patient);
    io.emit('command_dashboard_update', {
      event: 'patient_admitted',
      incident_id,
      hospital_id: req.params.id,
      patient_id: patientId,
      timestamp: new Date(),
    });

    console.log(`💉 Patient Admitted: ${patient.victim_name} | Hospital: ${hospital.name}`);

    res.json(patient);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all patients in hospital
router.get('/:id/patients', (req, res) => {
  const hospitalPatients = Array.from(patients.values()).filter(
    (p) => p.hospital_id === req.params.id
  );

  res.json(hospitalPatients);
});

// Update patient vitals
router.patch('/:hospital_id/patient/:patient_id/vitals', (req, res) => {
  const patient = patients.get(req.params.patient_id);

  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }

  const { heart_rate, blood_pressure, temperature, oxygen_saturation } = req.body;

  patient.vitals = {
    heart_rate: heart_rate || patient.vitals.heart_rate,
    blood_pressure: blood_pressure || patient.vitals.blood_pressure,
    temperature: temperature || patient.vitals.temperature,
    oxygen_saturation: oxygen_saturation || patient.vitals.oxygen_saturation,
    updated_at: new Date(),
  };

  patients.set(req.params.patient_id, patient);

  const io = req.app.get('io');
  io.emit('patient_vitals_updated', patient);

  res.json(patient);
});

// Update patient status
router.patch('/:hospital_id/patient/:patient_id/status', (req, res) => {
  const patient = patients.get(req.params.patient_id);

  if (!patient) {
    return res.status(404).json({ error: 'Patient not found' });
  }

  const { status } = req.body;
  patient.status = status || patient.status;

  // Release bed if patient is discharged
  if (status === 'discharged') {
    const hospital = hospitals.get(req.params.hospital_id);
    if (hospital) {
      hospital.beds_available += 1;
      if (patient.severity === 'P1') {
        hospital.emergency_beds += 1;
      }
      hospitals.set(req.params.hospital_id, hospital);
    }
  }

  patients.set(req.params.patient_id, patient);

  const io = req.app.get('io');
  io.emit('patient_status_updated', patient);

  res.json(patient);
});

// Get patient tracking by incident
router.get('/tracking/:incident_id', (req, res) => {
  const incidentPatients = Array.from(patients.values()).filter(
    (p) => p.incident_id === req.params.incident_id
  );

  res.json(incidentPatients);
});

module.exports = router;
