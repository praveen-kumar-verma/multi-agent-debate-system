import { debateAgents, judgeAgent } from "@/lib/agents";
import { callLLM } from "@/lib/ollama";
import type { AgentResponse, DebateResult, JudgeDecision } from "@/types/agent";

export async function runDebate(input: string): Promise<DebateResult> {
  const agentResponses = await Promise.all(
    debateAgents.map(async (agent): Promise<AgentResponse> => {
      const content = await callLLM(buildAgentPrompt(input, agent.name), agent.systemPrompt);

      return {
        agent,
        content
      };
    })
  );

  const judgeRawResponse = await callLLM(
    buildJudgePrompt(input, agentResponses),
    judgeAgent.systemPrompt,
    { temperature: 0.1 }
  );

  return {
    input,
    agentResponses,
    judge: parseJudgeDecision(judgeRawResponse),
    rawJudgeResponse: judgeRawResponse,
    createdAt: new Date().toISOString()
  };
}

function buildAgentPrompt(input: string, agentName: string) {
  return [
    `User query: ${input}`,
    "",
    `Respond as ${agentName}. Keep the answer concise, practical, and directly useful.`,
    "Do not mention other agents. Use clear paragraphs or bullets where helpful."
  ].join("\n");
}

function buildJudgePrompt(input: string, responses: AgentResponse[]) {
  const perspectives = responses
    .map(
      (response) =>
        `## ${response.agent.name}\n${response.content}`
    )
    .join("\n\n");

  return [
    `User query: ${input}`,
    "",
    "Agent perspectives:",
    perspectives,
    "",
    "Return a JSON object only. Shape:",
    '{ "finalDecision": "string", "confidence": 0.75, "reasoning": ["point one", "point two", "point three"] }'
  ].join("\n");
}

function parseJudgeDecision(rawResponse: string): JudgeDecision {
  const jsonText = extractJsonObject(rawResponse);

  try {
    const parsed = JSON.parse(jsonText) as Partial<JudgeDecision>;
    const confidence =
      typeof parsed.confidence === "number"
        ? Math.min(1, Math.max(0, parsed.confidence))
        : 0.5;

    return {
      finalDecision:
        typeof parsed.finalDecision === "string"
          ? parsed.finalDecision
          : rawResponse,
      confidence,
      reasoning: Array.isArray(parsed.reasoning)
        ? parsed.reasoning.map(String).filter(Boolean)
        : ["The judge response could not be fully structured."]
    };
  } catch {
    return {
      finalDecision: rawResponse,
      confidence: 0.5,
      reasoning: [
        "The judge returned prose instead of JSON, so the raw decision is shown as-is."
      ]
    };
  }
}

function extractJsonObject(text: string) {
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return text;
  }

  return text.slice(firstBrace, lastBrace + 1);
}
