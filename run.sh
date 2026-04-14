#!/bin/bash

echo "Starting Backend Server..."
source venv/bin/activate
uvicorn backend.api:app --reload --port 8000 &
BACKEND_PID=$!

echo "Starting Frontend Server..."
cd frontend
npm run dev &
FRONTEND_PID=$!

function cleanup {
  echo "Shutting down servers..."
  kill $BACKEND_PID
  kill $FRONTEND_PID
  exit
}

trap cleanup EXIT

echo "Services started. Press Ctrl+C to stop."
wait
