"use client";
import { cn } from "@/lib/cn";

export function Stepper({
  step,
  total,
  labels,
  onJump,
}: {
  step: number;
  total: number;
  labels: string[];
  onJump?: (n: number) => void;
}) {
  return (
    <ol
      className="mb-6 flex w-full overflow-x-auto rounded-lg border bg-white p-1 text-xs"
      aria-label="Wizard progress"
    >
      {Array.from({ length: total }).map((_, i) => {
        const n = i + 1;
        const active = n === step;
        const done = n < step;
        return (
          <li key={n} className="flex-1">
            <button
              type="button"
              aria-current={active ? "step" : undefined}
              onClick={() => onJump?.(n)}
              className={cn(
                "flex w-full flex-col items-start gap-0.5 rounded-md px-2 py-1.5 text-left",
                active && "bg-brand-100 text-brand-700",
                done && "text-slate-500",
              )}
            >
              <span className="font-semibold">Step {n}</span>
              <span className="truncate">{labels[i]}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
