Local Share BE
===============

TypeScript WebSocket broadcast server for `localShareFE`.

Scripts
- `npm run dev`: Run with reload via `ts-node-dev`.
- `npm run build`: Type-check and compile to `dist/`.
- `npm start`: Run compiled JS from `dist/`.

Setup
1. `cd localShareBE`
2. `npm install`
3. `npm run dev` (or `npm run build && npm start`)

Config
- Port: `5555` by default, override with `PORT=...`.
- Broadcasts every message it receives to all connected clients (including sender).

