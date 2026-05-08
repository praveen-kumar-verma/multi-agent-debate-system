"use client";

import { useMemo, useState } from "react";
import { BrainCircuit, Scale, Sparkles } from "lucide-react";
import { AgentCard } from "@/components/AgentCard";
import { InputBox } from "@/components/InputBox";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { DebateResult } from "@/types/agent";

const agentOrder = ["optimist", "critic", "analyst"] as const;

export default function Home() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<DebateResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const judgeConfidence = useMemo(() => {
    if (!result) {
      return 0;
    }

    return Math.round(result.judge.confidence * 100);
  }, [result]);

  async function startDebate() {
    const trimmed = query.trim();
    if (!trimmed || isLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/debate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ input: trimmed })
      });

      const payload = (await response.json()) as
        | DebateResult
        | { error: string; details?: string };

      if (!response.ok) {
        throw new Error(
          "error" in payload
            ? payload.details ?? payload.error
            : "The debate could not be completed."
        );
      }

      setResult(payload as DebateResult);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Something went wrong while running the debate."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-5 text-slate-950 sm:px-6 lg:px-8">
      <section className="mx-auto flex min-h-[calc(100vh-2.5rem)] w-full max-w-7xl flex-col gap-5">
        <header className="flex flex-col gap-4 rounded-lg border bg-white/78 px-4 py-4 shadow-glow backdrop-blur md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-md bg-slate-950 text-white">
              <BrainCircuit className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-normal text-slate-950 sm:text-2xl">
                Multi-Agent Debate System
              </h1>
              <p className="text-sm text-slate-600">
                Optimist, Critic, and Analyst debate in parallel. Judge decides.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-md border bg-slate-50 px-3 py-2 text-sm text-slate-600">
            <Sparkles className="size-4 text-teal-600" aria-hidden="true" />
            <span>Ollama local runtime</span>
          </div>
        </header>

        <InputBox
          value={query}
          onChange={setQuery}
          onSubmit={startDebate}
          isLoading={isLoading}
        />

        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <section className="grid flex-1 gap-5 lg:grid-cols-[1fr_380px]">
          <div className="debate-scrollbar grid max-h-[calc(100vh-15rem)] gap-4 overflow-y-auto pr-1 md:grid-cols-3 lg:max-h-none">
            {agentOrder.map((agentId) => {
              const response = result?.agentResponses.find(
                (item) => item.agent.id === agentId
              );

              return (
                <AgentCard
                  key={agentId}
                  agentId={agentId}
                  response={response}
                  isLoading={isLoading}
                />
              );
            })}
          </div>

          <aside className="flex min-h-[30rem] flex-col rounded-lg border border-purple-200 bg-white/86 shadow-glow backdrop-blur">
            <div className="border-b border-purple-100 p-4">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-md bg-purple-100 text-purple-700">
                  <Scale className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-950">Judge</h2>
                  <p className="text-sm text-slate-600">
                    Final decision and confidence
                  </p>
                </div>
              </div>
            </div>

            <div className="debate-scrollbar flex flex-1 flex-col gap-4 overflow-y-auto p-4">
              {isLoading ? (
                <JudgeSkeleton />
              ) : result ? (
                <>
                  <div className="rounded-lg border border-purple-100 bg-purple-50/70 p-4">
                    <p className="text-xs font-medium uppercase text-purple-700">
                      Final decision
                    </p>
                    <p className="mt-2 text-base font-semibold leading-7 text-slate-950">
                      {result.judge.finalDecision}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-700">
                        Confidence
                      </span>
                      <span className="font-semibold text-purple-700">
                        {judgeConfidence}%
                      </span>
                    </div>
                    <Progress value={judgeConfidence} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Key reasoning
                    </p>
                    <ul className="mt-3 space-y-2">
                      {result.judge.reasoning.map((point, index) => (
                        <li
                          key={`${point}-${index}`}
                          className="rounded-md border bg-white px-3 py-2 text-sm leading-6 text-slate-700"
                        >
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      navigator.clipboard.writeText(
                        JSON.stringify(result.judge, null, 2)
                      )
                    }
                  >
                    Copy Judge Output
                  </Button>
                </>
              ) : (
                <div className="grid flex-1 place-items-center text-center">
                  <div>
                    <p className="text-base font-medium text-slate-800">
                      Ready to judge the debate
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      Enter a query and start a debate to see the final decision
                      here.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}

function JudgeSkeleton() {
  return (
    <div className="space-y-4" aria-label="Judge response loading">
      <div className="h-28 animate-pulse rounded-lg bg-purple-100/70" />
      <div className="space-y-2">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-3 animate-pulse rounded bg-purple-100" />
      </div>
      <div className="space-y-2">
        <div className="h-14 animate-pulse rounded-md bg-slate-100" />
        <div className="h-14 animate-pulse rounded-md bg-slate-100" />
        <div className="h-14 animate-pulse rounded-md bg-slate-100" />
      </div>
    </div>
  );
}
