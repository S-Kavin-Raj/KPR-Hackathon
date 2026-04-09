# 🚨 ResqAI - Real-Time Accident Detection & Emergency Response System

A complete multi-tier emergency accident detection system that combines **Machine Learning**, **Real-Time Alerts**, **Live Incident Tracking**, and **Hospital Integration**.

---

## 🎯 System Overview

### Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)                 │
│  ├─ Sensor Simulation Engine                               │
│  ├─ Full-Screen Accident Alert (2-sec Hold-to-Confirm)    │
│  ├─ Live Map with Incident Markers                         │
│  ├─ Command Dashboard (Real-time Incident Tracking)        │
│  └─ Hospital Admin Dashboard (Patient Management)          │
└────────┬──────────────────────────────────────────────────┘
         │ Socket.io + REST API
┌────────▼──────────────────────────────────────────────────┐
│                  BACKEND (Node.js + Express)               │
│  ├─ Incident Management (In-Memory Storage)               │
│  ├─ Responder Coordination                                 │
│  ├─ Hospital Integration                                   │
│  ├─ Real-Time Socket.io Broadcast                         │
│  └─ ML Service Integration                                 │
└────────┬──────────────────────────────────────────────────┘
         │ REST API (HTTP)
┌────────▼──────────────────────────────────────────────────┐
│            ML SERVICE (Python + FastAPI)                   │
│  ├─ XGBoost Accident Detection Model                       │
│  ├─ Hybrid ML + Rule-Based System                          │
│  ├─ Edge Case Handling                                     │
│  │  ✓ Phone fall detection                                 │
│  │  ✓ Sudden braking (false positive filter)              │
│  │  ✓ Low-speed noise rejection                            │
│  │  ✓ High-speed crash override                            │
│  └─ Severity Classification (P1/P2/P3)                     │
└─────────────────────────────────────────────────────────────┘
```

---

## ✨ Key Features

### 🤖 ML-Powered Accident Detection
- **Hybrid System**: Combines ML predictions with rule-based logic
- **75% Accuracy**: Trained on real accident dataset
- **Edge Case Handling**: Filters false positives
- **Severity Classification**: P1 (Critical), P2 (High), P3 (Medium)

### 🚨 Emergency Response
- **Full-Screen Alert**: Immediate visual/audio notification
- **Hold-to-Confirm**: User must HOLD button for 2 seconds
- **Auto-Alert**: Triggers emergency services after 30 seconds of inactivity
- **No Manual Reporting**: Fully automated detection

### 📍 Real-Time Tracking
- **Live Map**: Shows accidents, responders, hospitals, police
- **GPS Integration**: Current location tracking
- **Incident Dashboard**: SLA timers, responder assignment
- **Patient Tracking**: Hospital integration for victim transfer

### 🏥 Hospital Admin Features
- **Live Patient Monitoring**: Vitals tracking
- **Bed Management**: Check availability
- **Ambulance Tracking**: Incoming patient ETA
- **Status Updates**: Patient progression through care stages

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ (Backend & Frontend)
- **Python** 3.8+ (ML Service)
- **npm** or **yarn** (Frontend package manager)

### 1️⃣ Setup ML Service

```bash
# Navigate to ML folder
cd Ai-Model

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
python Kpr/api.py

# ML service will be available at: http://127.0.0.1:8000
```

**Expected output:**
```
🚀 Starting ResqAI ML Service on http://127.0.0.1:8000
📡 Endpoints: /predict (POST), /health (GET), / (GET)
Uvicorn running on http://127.0.0.1:8000
```

### 2️⃣ Setup Backend

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Start server (already configured for in-memory storage - no DB needed)
npm run dev
# or
node server.js

# Backend will be available at: http://localhost:5000/api
```

**Expected output:**
```
◇ injected env (5) from backend\.env
🚀 ResqAI Server running on port 5000
📡 ML Service: http://127.0.0.1:8000
🎯 API: http://localhost:5000/api
```

### 3️⃣ Setup Frontend

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Frontend will be available at: http://localhost:5174
```

**Expected output:**
```
VITE v8.0.8  ready in 577 ms
➜  Local:   http://localhost:5174/
```

---

## 🎬 Demo Flow

### Step 1: Navigate to Vehicle Dashboard
1. Open `http://localhost:5174` in browser
2. Click on "Victim Dashboard" or go to `/victim/dashboard`

### Step 2: Select Accident Scenario
- **Normal Driving**: Regular city traffic
- **Sudden Braking**: Test false positive filter
- **Phone Fall**: Test false positive handling
- **Low/Medium Speed Collision**: P3/P2 accident
- **High Speed Crash**: P1 critical incident (80+ km/h)
- **Highway Collision**: P1 on highway (100+ km/h)

### Step 3: Simulate Accident
- Click **"🎬 Simulate Accident"** button
- System sends sensor data to ML API
- ML model predicts accident
- Backend creates incident if accident detected

### Step 4: Handle Alert
- **Full-screen popup appears** with incident details
- **HOLD the green button for 2 seconds** to confirm you're safe
  - If released early → alert resets
  - After 2 seconds → marked as safe, alert closes
  - If no response → auto alert triggers after 30 sec

### Step 5: Track Incident
- **Map shows**: Accident location (red marker), your position (blue)
- **Dashboard shows**: Incident status, severity, SLA timer
- **Real-time updates** from backend

### Step 6: Hospital Admin
- Switch to **Hospital Admin Dashboard**
- View admitted patients
- Update vitals (HR, O₂ Sat, Temperature)
- Manage patient status (In Treatment → Recovery → Discharged)

---

## 📊 Test Scenarios

### ✓ Successful Accident Detection
```
Scenario: High Speed Crash
Speed: 100 km/h
Impact: 9.5G
Expected: P1 CRITICAL - ✅ Detected
```

### ✓ False Positive Filter (Phone Fall)
```
Scenario: Phone Fall
Speed: 0 km/h
Impact: 1.5G
Jerk: 7.2
Expected: NO ACCIDENT - ✅ Filtered (Edge Case)
```

### ✓ Sudden Braking Filter
```
Scenario: Sudden Braking
Speed Before: 60 km/h → After: 8 km/h
Impact: 4.2G
Expected: NO ACCIDENT - ✅ Filtered (False Positive)
```

### ✓ Auto Alert Mechanic
```
Action: Alert shown, user does nothing
Expected: After 30 seconds → Auto alert triggered ✅
```

---

## 🔌 API Endpoints

### ML Service (FastAPI)
```
POST   /predict              - Send sensor data for prediction
GET    /health               - Health check
GET    /                     - API info
```

**Request Example:**
```bash
curl -X POST http://127.0.0.1:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "speed_before": 80,
    "speed_after": 5,
    "impact": 9.2,
    "jerk": 7.5,
    "time_to_stop": 3.2,
    "location_type": 1
  }'
```

**Response:**
```json
{
  "accident": true,
  "prediction": 1,
  "probability": 0.95,
  "severity": "P1",
  "speed_before": 80,
  "impact": 9.2
}
```

### Backend Service (Express)
```
GET    /api/incidents                      - Get all incidents
POST   /api/incidents/predict              - Send sensor data & create incident
PATCH  /api/incidents/:id/status           - Update incident status
POST   /api/incidents/:id/assign-responder - Assign responder
GET    /api/hospital/list                  - Get hospitals
POST   /api/hospital/:id/admit-patient     - Admit patient
PATCH  /api/hospital/:id/patient/:p_id/vitals - Update vitals
```

---

## 🏗️ Project Structure

```
KPR-Hackathon/
├── Ai-Model/                    (ML Service)
│   ├── Kpr/
│   │   ├── api.py              (FastAPI server)
│   │   ├── main.py             (ML training script)
│   │   ├── trainnedmodel.pkl   (XGBoost model)
│   │   └── accident_dataset.csv (Training data)
│   └── requirements.txt
│
├── backend/                     (Node.js Express)
│   ├── server.js               (Main server)
│   ├── .env                    (Config - no MONGO_URI needed!)
│   ├── routes/
│   │   ├── authRoute.js
│   │   ├── incidentRoute.js    (In-memory storage)
│   │   ├── responderRoute.js
│   │   └── hospitalRoute.js
│   ├── services/
│   │   └── mlService.js        (ML integration & edge case handling)
│   └── package.json
│
└── frontend/                    (React + Vite)
    ├── src/
    │   ├── components/
    │   │   ├── AccidentAlert.jsx           (Full-screen popup)
    │   │   ├── CommandDashboard.jsx        (Incident tracking)
    │   │   ├── Map.jsx                     (Leaflet map)
    │   │   └── HospitalAdminDashboard.jsx  (Hospital management)
    │   ├── pages/
    │   │   └── victim/
    │   │       └── VictimDashboard.jsx     (Main demo page)
    │   ├── utils/
    │   │   ├── sensorSimulation.js         (Sensor data generator)
    │   │   └── offlineSync.js
    │   ├── styles/
    │   │   ├── AccidentAlert.css
    │   │   ├── Dashboard.css
    │   │   ├── Map.css
    │   │   ├── HospitalDashboard.css
    │   │   └── VictimDashboard.css
    │   ├── App.jsx
    │   └── context/
    │       └── AuthContext.jsx
    └── package.json
```

---

## 🎨 UI/UX Highlights

### Accident Alert Popup
- **Full-screen overlay** with blur background
- **Pulsing red warning** animation
- **Color-coded severity**: P1 (Red), P2 (Orange), P3 (Yellow)
- **2-second hold button** with progress bar
- **SLA timer** counting down
- **Auto-alert status** display after 30 seconds

### Command Dashboard
- **Real-time incident cards** with status badges
- **SLA timers** with critical alert at <60 sec
- **Responder assignment** tracking
- **User confirmation status** badges

### Live Map
- **Blue marker**: Current user location
- **Red pulsing marker**: Accident location
- **Green markers**: Hospitals
- **Orange markers**: Police stations
- **Auto-zoom** to incident location

### Hospital Dashboard
- **Live patient list** with search/filter
- **Vitals monitoring**: HR, O₂ Sat, Temperature
- **Status workflow**: Admitted → In Treatment → Recovery → Discharged
- **Bed management**: Real-time availability
- **Incoming ambulances** with ETA

---

## ⚡ Performance Optimizations

✅ **In-Memory Storage** - No database overhead
✅ **Socket.io Real-Time** - Instant updates
✅ **Sensor Simulation** - Realistic data generation
✅ **Hybrid ML** - Fast edge case filtering
✅ **Offline Mode Support** - Queues alerts if API fails
✅ **Mobile Responsive** - Adapts to all screen sizes

---

## 🔐 Data Storage (Current Implementation)

- ✅ **No MongoDB Required**
- ✅ Incidents stored in Node.js memory Map
- ✅ Responders stored in Node.js memory Map
- ✅ Patients stored in Node.js memory Map
- 💡 **Upgrade Path**: Replace Map with Redis or PostgreSQL for production

---

## 🛠️ Troubleshooting

### Frontend Won't Connect to Backend
```
Error: "Cannot reach http://localhost:5000"
Fix: Ensure backend is running on port 5000
```

### ML API Returns 0% Probability
```
Error: "Model prediction always 0"
Fix: Ensure trainnedmodel.pkl exists in Kpr/ folder
```

### Leaflet Map Not Showing
```
Error: "Map displays blank"
Fix: Check browser console - Leaflet CSS might be missing
```

### Python Not Found
```
Error: "Python was not found"
Fix: 
- Install Python 3.8+ from python.org
- Or use: `python3 api.py` instead of `python api.py`
```

---

## 📖 Key Documentation Files

- `backend/.env` - Backend configuration
- `Ai-Model/requirements.txt` - ML dependencies
- `frontend/package.json` - Frontend dependencies
- This README - Complete setup & demo guide

---

## 🎓 Educational Value

This project demonstrates:
✅ Full-stack application development
✅ Machine learning integration
✅ Real-time socket communication
✅ Accident detection systems
✅ Emergency response workflows
✅ Healthcare system integration
✅ Edge case handling in ML
✅ Hybrid AI systems

---

## 👥 Team Credits

Built for: **KPR Hackathon**
Focus: **Real-Time Accident Detection & Emergency Response**
Tech Stack: **React, Node.js, Python/FastAPI, XGBoost**

---

## 📄 License

This project is open-source for hackathon purposes.

---

## 🚀 Ready to Demo?

```bash
# Terminal 1: Start ML Service
cd Ai-Model
python Kpr/api.py

# Terminal 2: Start Backend
cd backend
node server.js

# Terminal 3: Start Frontend
cd frontend
npm run dev

# Open browser: http://localhost:5174
# Navigate to: Victim Dashboard
# Click: "🎬 Simulate Accident"
# Hold: Green button for 2 seconds
# Marvel at: Real-time incident tracking!
```

---

**🎉 ResqAI - Detecting accidents. Saving lives. 24/7. 🚨**
