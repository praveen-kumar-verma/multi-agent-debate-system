import { NextResponse } from "next/server";
import { runDebate } from "@/lib/orchestrator";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { input?: unknown };
    const input = typeof body.input === "string" ? body.input.trim() : "";

    if (!input) {
      return NextResponse.json(
        { error: "A debate query is required." },
        { status: 400 }
      );
    }

    const result = await runDebate(input);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: "Debate execution failed.",
        details:
          error instanceof Error
            ? error.message
            : "Unknown error while calling the AI runtime."
      },
      { status: 500 }
    );
  }
}
