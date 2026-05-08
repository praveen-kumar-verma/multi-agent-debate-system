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
OLLAMA_MODEL=llama3
```

You can switch to `mistral` or another local Ollama model by changing `OLLAMA_MODEL`.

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
