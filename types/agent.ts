export type AgentId = "optimist" | "critic" | "analyst" | "judge";

export type AgentConfig = {
  id: AgentId;
  name: string;
  description: string;
  systemPrompt: string;
  borderClass: string;
  iconClass: string;
};

export type AgentResponse = {
  agent: AgentConfig;
  content: string;
};

export type JudgeDecision = {
  finalDecision: string;
  confidence: number;
  reasoning: string[];
};

export type DebateResult = {
  input: string;
  agentResponses: AgentResponse[];
  judge: JudgeDecision;
  rawJudgeResponse: string;
  createdAt: string;
};
