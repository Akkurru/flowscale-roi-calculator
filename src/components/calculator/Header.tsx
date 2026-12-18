"use client";

import { RotateCcw, Workflow } from "lucide-react";
import { CopyLinkButton } from "./CopyLinkButton";
import { ANNUAL_DISCOUNT, type Billing } from "@/lib/roi";

interface HeaderProps {
  billing: Billing;
  onBillingChange: (b: Billing) => void;
  onReset: () => void;
  onCopyLink: () => Promise<boolean>;
  resetDisabled: boolean;
}

export function Header({ billing, onBillingChange, onReset, onCopyLink, resetDisabled }: HeaderProps) {
  return (
    <header className="print-hidden sticky top-0 z-20 border-b border-zinc-800/80 bg-[#09090b]/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-emerald-400 to-indigo-500 text-zinc-950">
            <Workflow className="size-4.5" strokeWidth={2.5} aria-hidden />
          </span>
          <div className="leading-tight">
            <p className="hidden text-base font-semibold tracking-tight text-zinc-50 min-[460px]:block">FlowScale</p>
            <p className="hidden text-xs text-zinc-400 sm:block">Cost &amp; ROI Calculator</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <div
            role="radiogroup"
            aria-label="Billing period"
            className="relative grid grid-cols-2 rounded-lg border border-zinc-800 bg-[#18181b] p-1"
          >
            <span
              aria-hidden
              className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-md bg-zinc-700 shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                billing === "annual" ? "translate-x-full" : "translate-x-0"
              }`}
            />
            {(["monthly", "annual"] as const).map((b) => {
              const active = billing === b;
              return (
                <button
                  key={b}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onBillingChange(b)}
                  className={`relative z-10 flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors duration-200 sm:px-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 ${
                    active ? "text-zinc-50" : "text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  {b === "monthly" ? "Monthly" : "Annual"}
                  {b === "annual" && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums transition-colors duration-200 ${
                        active ? "bg-emerald-400/15 text-emerald-300" : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      −{ANNUAL_DISCOUNT * 100}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <CopyLinkButton onCopy={onCopyLink} />

          <button
            type="button"
            onClick={onReset}
            disabled={resetDisabled}
            className="flex items-center gap-1.5 rounded-lg border border-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800/60 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <RotateCcw className="size-4" aria-hidden />
            <span className="hidden sm:inline">Reset Defaults</span>
            <span className="sm:hidden">Reset</span>
          </button>
        </div>
      </div>
    </header>
  );
}
