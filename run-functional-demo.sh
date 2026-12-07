#!/usr/bin/env bash
set -euo pipefail
export FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
export FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
bun run dev -- --host 127.0.0.1 --port 4173 > /tmp/zapia-vite.log 2>&1 &
VITE_PID=$!
trap 'kill "$VITE_PID" 2>/dev/null || true' EXIT
for _ in $(seq 1 60); do
  if curl -fsS http://127.0.0.1:4173/ >/dev/null; then break; fi
  sleep 1
done
curl -fsS http://127.0.0.1:4173/ >/dev/null
cp ../functional-demo.mjs ./functional-demo.mjs
node ./functional-demo.mjs
