"use client";

import { Copy, LineChart, ShieldAlert, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { agentsById } from "@/lib/agents";
import type { AgentId, AgentResponse } from "@/types/agent";

type AgentCardProps = {
  agentId: Exclude<AgentId, "judge">;
  response?: AgentResponse;
  isLoading: boolean;
};

const iconByAgent = {
  optimist: Sprout,
  critic: ShieldAlert,
  analyst: LineChart
};

export function AgentCard({ agentId, response, isLoading }: AgentCardProps) {
  const agent = agentsById[agentId];
  const Icon = iconByAgent[agentId];

  return (
    <article
      className={`flex min-h-80 animate-fade-up flex-col rounded-lg border-l-4 bg-white/88 shadow-glow backdrop-blur ${agent.borderClass}`}
    >
      <div className="flex items-start justify-between gap-3 border-b p-4">
        <div className="flex items-center gap-3">
          <div className={`grid size-10 place-items-center rounded-md ${agent.iconClass}`}>
            <Icon className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-950">{agent.name}</h2>
            <p className="text-sm text-slate-600">{agent.description}</p>
          </div>
        </div>

        {response?.content ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={`Copy ${agent.name} response`}
            onClick={() => navigator.clipboard.writeText(response.content)}
          >
            <Copy className="size-4" aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      <div className="debate-scrollbar flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <AgentSkeleton />
        ) : response ? (
          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
            {response.content}
          </p>
        ) : (
          <div className="grid h-full place-items-center text-center text-sm leading-6 text-slate-500">
            Waiting for a query.
          </div>
        )}
      </div>
    </article>
  );
}

function AgentSkeleton() {
  return (
    <div className="space-y-3" aria-label="Agent response loading">
      <div className="h-4 w-11/12 animate-pulse rounded bg-slate-200" />
      <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
      <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
      <div className="h-4 w-10/12 animate-pulse rounded bg-slate-100" />
      <div className="mt-6 h-4 w-full animate-pulse rounded bg-slate-100" />
      <div className="h-4 w-7/12 animate-pulse rounded bg-slate-100" />
    </div>
  );
}
