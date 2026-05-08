type OllamaGenerateResponse = {
  response?: string;
  error?: string;
};

const OLLAMA_URL =
  process.env.OLLAMA_URL ?? "http://localhost:11434/api/generate";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "llama3";

export async function callLLM(
  prompt: string,
  systemPrompt: string,
  options?: { model?: string; temperature?: number }
) {
  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: options?.model ?? OLLAMA_MODEL,
      prompt,
      system: systemPrompt,
      stream: false,
      options: {
        temperature: options?.temperature ?? 0.3
      }
    })
  });

  if (!response.ok) {
    throw new Error(
      `Ollama request failed with ${response.status}: ${response.statusText}`
    );
  }

  const payload = (await response.json()) as OllamaGenerateResponse;

  if (payload.error) {
    throw new Error(payload.error);
  }

  if (!payload.response) {
    throw new Error("Ollama returned an empty response.");
  }

  return payload.response.trim();
}
