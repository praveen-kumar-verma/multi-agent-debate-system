"use client";

import { Loader2, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

type InputBoxProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
};

export function InputBox({
  value,
  onChange,
  onSubmit,
  isLoading
}: InputBoxProps) {
  return (
    <form
      className="rounded-lg border bg-white/84 p-3 shadow-glow backdrop-blur"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <label className="flex-1">
          <span className="mb-2 block text-sm font-medium text-slate-700">
            Debate query
          </span>
          <textarea
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Should our startup adopt a local-first AI architecture for customer support?"
            className="min-h-24 w-full resize-none rounded-md border bg-white px-3 py-3 text-sm leading-6 text-slate-950 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
            disabled={isLoading}
          />
        </label>
        <Button
          type="submit"
          size="lg"
          disabled={isLoading || !value.trim()}
          className="md:mb-0.5"
        >
          {isLoading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <SendHorizontal className="size-4" aria-hidden="true" />
          )}
          Start Debate
        </Button>
      </div>

      {isLoading ? (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-full origin-left animate-pulsebar rounded-full bg-teal-500" />
        </div>
      ) : null}
    </form>
  );
}
