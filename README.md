# RESQAI — Emergency Response Platform

AI-powered emergency detection system that identifies accidents, validates signals to prevent false positives, and dispatches emergency responders — even when the user is unconscious or offline.

Built at KPR Hackathon.

## Problem

Existing emergency response systems rely on manual activation. In real accident scenarios, users may be unconscious and unable to call for help.

## Solution

RESQAI uses multi-sensor validation (free fall + impact + stillness sequence) to detect genuine accidents and automatically trigger emergency alerts with fail-safe logic and offline capability.

## Features

- **Multi-Signal Validation:** Prevents false positives from phone drops or sudden braking
- **Offline Mode:** IndexedDB stores incident data locally; syncs when reconnected
- **Fail-Safe Response:** Auto-triggers P1 alert if user ignores popup for 20 seconds
- **False Alert Recovery:** 30-second post-alert cancellation window
- **No Database Required:** Falls back to in-memory store if `MONGO_URI` is absent
- **Role-Based Access:** Separate UI for victims, responders, and admins
- **Real-time Updates:** Socket.io for live incident status

## Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | React, Vite, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express, Socket.io, Mongoose |
| Database | MongoDB (optional — falls back to memory) |
| Real-time | Socket.io |
| Offline | IndexedDB |

## Project Structure

```
├── frontend/    # React + Vite client application
└── backend/     # Node.js + Express + Socket.io server
```

## Running Locally

**Backend:**
```bash
cd backend
npm install
# Optional: copy backend/.env.example to backend/.env and add MONGO_URI
node server.js
# Runs on port 5000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
# If deploying to production, set VITE_API_URL to your backend URL
```

## Access Controls

| Login email contains | Role |
|---------------------|------|
| "admin" | Admin dashboard |
| "responder" | Responder interface |
| anything else | Victim/user app |

## Deployment Readiness

- Backend: Configurable for Railway or Render (PORT is dynamically assigned)
- Frontend: Ready for Vercel or Netlify (set `VITE_API_URL` for production)

## Author

**S. Kavin Raj**
[LinkedIn](https://www.linkedin.com/in/s-kavin-raj/) · [GitHub](https://github.com/S-Kavin-Raj/)
