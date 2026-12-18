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
    <fieldset className="m-0 w-full min-w-0 max-w-full space-y-3 border-0 p-0">
      <legend className="mb-3 block w-full p-0 pt-0.5 text-sm font-medium leading-5 text-zinc-300">Plan tier</legend>
      <div className="grid w-full min-w-0 max-w-full grid-cols-1 gap-2.5">
        {PLANS.map((plan) => {
          const active = plan.id === value;
          const price = seatPrice(plan, billing);
          const discounted = price !== plan.seatPrice;
          return (
            <label
              key={plan.id}
              className={`group relative flex w-full min-w-0 max-w-full cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-[border-color,background-color,box-shadow,transform] duration-200 ease-out active:scale-[0.99] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-indigo-400 ${
                active
                  ? "border-indigo-400/70 bg-indigo-500/10 shadow-[0_0_0_1px_rgb(129_140_248/0.45),0_6px_20px_-8px_rgb(99_102_241/0.5)]"
                  : "border-zinc-800 bg-zinc-900/40 hover:-translate-y-px hover:border-zinc-600 hover:bg-zinc-800/50 hover:shadow-md hover:shadow-black/30"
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
                className={`grid size-5 shrink-0 place-items-center rounded-full border transition-[background-color,border-color] duration-200 ${
                  active ? "border-indigo-400 bg-indigo-400 text-zinc-950" : "border-zinc-600"
                }`}
              >
                <Check
                  className={`size-3 transition-[opacity,transform] duration-200 ${active ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
                  strokeWidth={3.5}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-zinc-100">{plan.name}</span>
                <span className="block truncate text-xs text-zinc-400">{plan.tagline}</span>
              </span>
              <span className="min-w-[5.5rem] shrink-0 text-right tabular-nums sm:min-w-[7rem]">
                <span key={price} className="fs-pop block text-base font-semibold text-zinc-50">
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
