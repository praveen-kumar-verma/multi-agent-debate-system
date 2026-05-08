#!/usr/bin/env sh
set -eu

export PORT="${PORT:-7860}"
export HOSTNAME="${HOSTNAME:-0.0.0.0}"
export OLLAMA_HOST="${OLLAMA_HOST:-127.0.0.1:11434}"
export OLLAMA_URL="${OLLAMA_URL:-http://localhost:11434/api/generate}"
export OLLAMA_MODEL="${OLLAMA_MODEL:-llama3.2:1b}"
export OLLAMA_MODELS="${OLLAMA_MODELS:-/home/user/.ollama/models}"

mkdir -p "$OLLAMA_MODELS"

ollama serve &
OLLAMA_PID="$!"

cleanup() {
  kill "$OLLAMA_PID" 2>/dev/null || true
}
trap cleanup INT TERM EXIT

OLLAMA_BASE_URL="${OLLAMA_URL%/api/generate}"

echo "Waiting for Ollama on $OLLAMA_BASE_URL..."
attempt=1
until curl -fsS "$OLLAMA_BASE_URL/api/tags" >/dev/null 2>&1; do
  if [ "$attempt" -ge 60 ]; then
    echo "Ollama did not become ready in time."
    exit 1
  fi

  attempt=$((attempt + 1))
  sleep 1
done

if ! ollama list | awk 'NR > 1 { print $1 }' | grep -Fx "$OLLAMA_MODEL" >/dev/null 2>&1; then
  echo "Pulling Ollama model: $OLLAMA_MODEL"
  ollama pull "$OLLAMA_MODEL"
else
  echo "Ollama model already present: $OLLAMA_MODEL"
fi

echo "Starting Next.js on 0.0.0.0:$PORT"
exec node server.js
