LocalShare – Setup and Run
==========================

Simple network text sharing over WebSockets. It uses NO Authentication and should therefore only be used in local networks. 
This Application is not designed to be secure, just to deliver the shared messages directly between devices in a private local network.
Use at your own risk.

Prerequisites
- Node.js 18+ and npm

Install Dependencies
- Frontend: `cd localShareFE && npm install`
- Backend: `cd localShareBE && npm install`

Development
- Backend (ws://localhost:5555):
  - `cd localShareBE`
  - `npm run dev`
- Frontend (Vite dev server):
  - `cd localShareFE`
  - `npm run dev` (or `npm run dev:host` to bind on your LAN)

Production
- One command from repo root:
  - `bash ./start-prod.sh`
  - Frontend: http://localhost:5678
  - WebSocket backend: ws://localhost:5679
- Or run separately:
  - Backend: `cd localShareBE && npm run build && npm run start:prod`
  - Frontend: `cd localShareFE && npm run start:prod` (serves built app on port 5678)

Configuration
- Frontend WS URL resolution (prod and dev):
  - `VITE_WS_URL`: full WebSocket URL (e.g., `wss://host:port` or `ws://host:port`).
  - or `VITE_WS_HOST` and `VITE_WS_PORT`.
  - Defaults: host = current page host, port = `5679` in production, `5555` in development.
- Backend port:
  - `PORT` overrides the listen port.
  - Defaults: `5679` in production, `5555` in development.

Usage Notes
- Typing in the input (multiline) sends your text to the server after 100 ms of inactivity.
- Server broadcasts to all other clients; the sender does not receive its own message back.
- The UI shows connection status and a copyable text area with a “Copy” button.

Troubleshooting
- If the frontend can’t connect, confirm the backend is running and ports are open (firewall, Docker, etc.).
- For LAN access in dev, run the frontend with `npm run dev:host` and consider setting `VITE_WS_HOST` to your machine’s IP.
- In production behind HTTPS, set `VITE_WS_URL` to `wss://` and terminate TLS at a reverse proxy.

