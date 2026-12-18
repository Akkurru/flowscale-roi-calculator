"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  ANNUAL_DISCOUNT,
  DAYS_PER_MONTH,
  WEEKS_PER_MONTH,
  formatHours,
  formatInt,
  formatPayback,
  formatUsd,
  type CalculatorState,
  type RoiResult,
} from "@/lib/roi";

function Row({ label, formula, value }: { label: string; formula: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="min-w-0">
        <span className="block text-zinc-200">{label}</span>
        <span className="mt-0.5 block text-xs text-zinc-500">{formula}</span>
      </dt>
      <dd className="shrink-0 font-medium text-zinc-300">{value}</dd>
    </div>
  );
}

/** Collapsible, always-expanded-in-print explanation of the math in `lib/roi.ts`. */
export function Assumptions({ state, result }: { state: CalculatorState; result: RoiResult }) {
  const [open, setOpen] = useState(false);
  const pb = formatPayback(result.payback);
  const annual = state.billing === "annual";
  const seat = formatUsd(result.pricePerSeat, !Number.isInteger(result.pricePerSeat));

  return (
    <section aria-labelledby="assumptions-title" className="rounded-2xl border border-zinc-800 bg-[#18181b]">
      <h2 id="assumptions-title" className="text-sm font-semibold text-zinc-100">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="assumptions-body"
          className="flex w-full items-center justify-between gap-3 rounded-2xl p-5 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-400 sm:px-6"
        >
          How it&apos;s calculated
          <ChevronDown
            aria-hidden
            className={`print-hidden size-4 text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h2>

      {/* Always shown when printing (see globals.css). */}
      <div
        id="assumptions-body"
        data-open={open}
        className="fs-assumptions-body border-t border-zinc-800 px-5 pb-5 text-sm tabular-nums sm:px-6"
      >
        <dl className="divide-y divide-zinc-800">
          <Row
            label="Hours saved per month"
            formula={`team × hrs/week × ${WEEKS_PER_MONTH.toFixed(2)} weeks/month (52 ÷ 12)`}
            value={`${state.teamSize} × ${formatHours(state.hoursSaved)} × ${WEEKS_PER_MONTH.toFixed(2)} = ${formatInt(result.hoursSavedPerMonth)} hrs`}
          />
          <Row
            label="Gross time value saved"
            formula="hours saved per month × average hourly cost"
            value={`${formatInt(result.hoursSavedPerMonth)} × ${formatUsd(state.hourlyCost)} = ${formatUsd(result.grossSavings)}`}
          />
          <Row
            label="Software cost per month"
            formula={`seats × seat price; annual billing takes ${ANNUAL_DISCOUNT * 100}% off, shown per month`}
            value={`${state.teamSize} × ${seat} = ${formatUsd(result.softwareCost)}`}
          />
          <Row
            label="Net gain and ROI"
            formula="net gain = gross value − software cost; ROI = net gain ÷ software cost"
            value={`${formatUsd(result.netGain)} · ${Math.round(result.roiPercent)}%`}
          />
          <Row
            label="Payback period"
            formula={`${annual ? "12-month" : "monthly"} payment ÷ (gross value ÷ ${DAYS_PER_MONTH.toFixed(1)} days/month)`}
            value={
              result.payback.kind === "none"
                ? "No payback"
                : `${formatUsd(result.billingCommitment)} → ${pb.value} ${pb.unit}`
            }
          />
        </dl>
        <ul className="mt-4 list-disc space-y-1 pl-4 text-xs text-zinc-500">
          <li>One seat is purchased per team member; no implementation or training costs are included.</li>
          <li>Hours saved are assumed to be fully reclaimed and valued at the average hourly cost entered.</li>
          <li>Annual billing is paid up front (12× the discounted monthly equivalent), which sets the payback target.</li>
          <li>Estimates only; results are illustrative rather than a guarantee.</li>
        </ul>
      </div>
    </section>
  );
}
