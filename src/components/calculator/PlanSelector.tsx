"use client";

import { Check } from "lucide-react";
import { PLANS, formatUsd, seatPrice, type Billing, type PlanId } from "@/lib/roi";

interface PlanSelectorProps {
  value: PlanId;
  billing: Billing;
  onChange: (p: PlanId) => void;
}

export function PlanSelector({ value, billing, onChange }: PlanSelectorProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="mb-3 text-sm font-medium text-zinc-300">Plan tier</legend>
      <div className="grid gap-2.5">
        {PLANS.map((plan) => {
          const active = plan.id === value;
          const price = seatPrice(plan, billing);
          const discounted = price !== plan.seatPrice;
          return (
            <label
              key={plan.id}
              className={`group relative flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-400 ${
                active
                  ? "border-indigo-400/70 bg-indigo-500/10"
                  : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-800/40"
              }`}
            >
              <input
                type="radio"
                name="plan"
                value={plan.id}
                checked={active}
                onChange={() => onChange(plan.id)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={`grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${
                  active ? "border-indigo-400 bg-indigo-400 text-zinc-950" : "border-zinc-600"
                }`}
              >
                {active && <Check className="size-3" strokeWidth={3.5} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-zinc-100">{plan.name}</span>
                <span className="block truncate text-xs text-zinc-400">{plan.tagline}</span>
              </span>
              <span className="text-right tabular-nums">
                <span className="block text-base font-semibold text-zinc-50">
                  {formatUsd(price, !Number.isInteger(price))}
                </span>
                <span className="block text-[11px] text-zinc-400">
                  {discounted && (
                    <s className="mr-1 text-zinc-500">{formatUsd(plan.seatPrice)}</s>
                  )}
                  /seat/mo
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {billing === "annual" && (
        <p className="text-xs text-zinc-400">Annual prices shown per month, billed yearly.</p>
      )}
    </fieldset>
  );
}
