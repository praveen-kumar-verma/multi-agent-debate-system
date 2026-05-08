---
title: Multi Agent Debate System
emoji: 🧠
colorFrom: teal
colorTo: purple
sdk: docker
app_port: 7860
---

# Multi-Agent Debate System

A production-minded MVP for a local Ollama-powered multi-agent debate workflow.

## Features

- Next.js App Router frontend and API route backend
- Modular Ollama adapter with swappable model configuration
- Configurable Optimist, Critic, Analyst, and Judge agents
- Parallel execution for debate agents
- Central orchestrator designed for future multi-round workflows
- Premium UI with agent cards, loading skeletons, copy actions, and judge confidence bar

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start Ollama and pull a lightweight model:

```bash
ollama pull llama3
ollama serve
```

3. Start the app:

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## Configuration

Set these environment variables if needed:

```bash
OLLAMA_URL=http://localhost:11434/api/generate
OLLAMA_MODEL=llama3.2:1b
```

You can switch to `mistral`, `llama3`, or another local Ollama model by changing `OLLAMA_MODEL`.

## Deploy Free On Hugging Face Spaces

This branch is prepared for Hugging Face Spaces using the Docker SDK. It runs
Next.js and Ollama in the same container because Spaces does not run Docker
Compose.

1. Create a new Space at Hugging Face.
2. Choose `Docker` as the SDK.
3. Choose `CPU Basic` free hardware.
4. Push this branch to the Space repository or connect it from GitHub.
5. Wait for the build to finish, then open the Space URL.

The container exposes port `7860`, starts Ollama, pulls
`llama3.2:1b` by default, and starts the Next.js standalone server.

Free Spaces can sleep when inactive. The first request after sleep can be slow
because Ollama and the model need to warm up.

## Deploy With Docker

The Ollama runtime must be reachable from the Next.js server. The included
`docker-compose.yml` runs both services on the same Docker network.

1. Build and start the stack:

```bash
docker compose up -d --build
```

2. Pull the model inside the Ollama container:

```bash
docker compose exec ollama ollama pull llama3
```

3. Open the app:

```text
http://YOUR_SERVER_IP:3000
```

For a public production URL, put a reverse proxy such as Nginx, Caddy, or your
cloud provider load balancer in front of port `3000`, then point your domain at
the server.

## Architecture

- `app/api/debate/route.ts` validates requests and invokes the orchestrator.
- `lib/agents.ts` defines configurable agent metadata and prompts.
- `lib/ollama.ts` owns local LLM calls.
- `lib/orchestrator.ts` runs parallel agents, collects outputs, and asks the Judge for structured JSON.
- `types/agent.ts` centralizes shared contracts.
