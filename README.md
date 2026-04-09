# RESQAI 🚨

An AI-powered emergency response platform engineered with fail-safe mechanisms to detect accidents, prevent false positives, and dispatch emergency response when users are unconscious or off-grid.

## Core Features Implemented

1. **Multi-Signal Validation**: Prevents phone drops / sudden brakes from triggering false P1 alerts by ensuring free fall + impact + stillness sequence.
2. **Offline Mode**: Uses IndexedDB to store incidents. If network drops, events queue up and sync when reconnected. System works without internet locally.
3. **Fail-Safe Response**: If UI popup is ignored by user for 20 seconds, the system auto-triggers P1 alert.
4. **False Alert Recovery**: 30-second post-alert cancellation window.
5. **No DB Required**: App automatically falls back to an In-Memory Object store if `MONGO_URI` is not provided.

## Project Structure

- `/frontend` - React.js (Vite + Tailwind CSS + Framer Motion)
- `/backend` - Node.js (Express + Socket.io + Mongoose)

## How to Run Locally

### 1. Backend Server
1. `cd backend`
2. `npm install`
3. Optional: Copy `backend/.env.example` to `backend/.env` and add a `MONGO_URI`. (If omitted, system uses mock memory DB).
4. `node server.js`

Backend running on port: **5000**

### 2. Frontend Client
1. `cd frontend`
2. `npm install`
3. `npm run dev`

### Access Control Hints
- For Admin UI, add "admin" in email at Login
- For Responder UI, add "responder" in email at Login 
- Default goes to Victim App

## Deployment Readiness
- Backend: Ready for Render/Railway (PORT dynamically assigned)
- Frontend: Ready for Vercel/Netlify. Ensure `VITE_API_URL` is set accordingly if building for production. (Currently points to localhost:5000)
