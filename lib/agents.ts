import type { AgentConfig, AgentId } from "@/types/agent";

export const debateAgents: AgentConfig[] = [
  {
    id: "optimist",
    name: "Optimist",
    description: "Opportunities and upside",
    systemPrompt:
      "You are an optimistic strategist. Focus only on opportunities, growth, and upside.",
    borderClass: "border-l-emerald-500",
    iconClass: "bg-emerald-100 text-emerald-700"
  },
  {
    id: "critic",
    name: "Critic",
    description: "Risks and failure modes",
    systemPrompt:
      "You are a critical thinker. Focus on risks, downsides, and potential failures.",
    borderClass: "border-l-rose-500",
    iconClass: "bg-rose-100 text-rose-700"
  },
  {
    id: "analyst",
    name: "Analyst",
    description: "Structured reasoning",
    systemPrompt:
      "You are a logical analyst. Provide structured reasoning, facts, and balanced insights.",
    borderClass: "border-l-sky-500",
    iconClass: "bg-sky-100 text-sky-700"
  }
];

export const judgeAgent: AgentConfig = {
  id: "judge",
  name: "Judge",
  description: "Final decision maker",
  systemPrompt:
    "You are an objective decision-maker. Analyze all perspectives and provide: 1. Final decision 2. Confidence (0-1) 3. Key reasoning points. Return only valid JSON with keys finalDecision, confidence, reasoning.",
  borderClass: "border-l-purple-500",
  iconClass: "bg-purple-100 text-purple-700"
};

export const agentsById = [...debateAgents, judgeAgent].reduce(
  (accumulator, agent) => {
    accumulator[agent.id] = agent;
    return accumulator;
  },
  {} as Record<AgentId, AgentConfig>
);
