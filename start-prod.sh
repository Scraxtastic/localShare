#!/usr/bin/env bash
set -euo pipefail

# Start backend on 5679 and frontend preview on 5678

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cleanup() {
  if [[ -n "${BE_PID:-}" ]] && kill -0 "$BE_PID" 2>/dev/null; then
    kill "$BE_PID" || true
  fi
}
trap cleanup EXIT INT TERM

echo "[start] Building and starting backend on 5679..."
(
  cd "$ROOT_DIR/localShareBE"
  npm run build >/dev/null 2>&1 || npm run build
  PORT=5679 NODE_ENV=production npm run start &
  BE_PID=$!
  echo "$BE_PID" > "$ROOT_DIR/.be.pid"
)

sleep 0.5

echo "[start] Building and previewing frontend on 5678..."
(
  cd "$ROOT_DIR/localShareFE"
  npm run build
  npm run preview -- --port 5678 --strictPort --host
)

