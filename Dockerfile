FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:22-bookworm-slim AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=7860
ENV HOSTNAME=0.0.0.0
ENV OLLAMA_HOST=127.0.0.1:11434
ENV OLLAMA_URL=http://localhost:11434/api/generate
ENV OLLAMA_MODEL=llama3.2:1b
ENV OLLAMA_MODELS=/home/user/.ollama/models

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

RUN curl -fsSL https://ollama.com/install.sh | sh

RUN useradd -m -u 1000 user \
  && mkdir -p /home/user/.ollama /app \
  && chown -R user:user /home/user /app

COPY --from=builder --chown=user:user /app/public ./public
COPY --from=builder --chown=user:user /app/.next/standalone ./
COPY --from=builder --chown=user:user /app/.next/static ./.next/static
COPY --chown=user:user scripts/start-hf.sh ./scripts/start-hf.sh

RUN chmod +x ./scripts/start-hf.sh

USER user
EXPOSE 7860

CMD ["./scripts/start-hf.sh"]
