# Terminal Security Assistant

A React + Express app for a security dashboard, AI-like chat, and live network monitoring.

## Quick start

### Frontend

```bash
npm install
npm run dev -- --host 0.0.0.0
```

### Backend

```bash
cd server
npm install
npm run dev
```

### Run together

```bash
npm install
npm run dev:all
```

## API endpoints

- GET /api/health
- GET /api/network
- GET /api/devices
- GET /api/services
- GET /api/chat
- POST /api/chat

## Notes

This app is designed to be backend-powered and extendable. Replace the mock network state with real system telemetry or a Windows PowerShell bridge when needed.
