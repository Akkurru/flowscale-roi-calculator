import { Percent, Timer, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { formatPayback, formatPercent, formatUsd, type Billing, type RoiResult } from "@/lib/roi";

function Kpi({
  label,
  icon,
  value,
  unit,
  note,
  tone,
}: {
  label: string;
  icon: ReactNode;
  value: string;
  unit?: string;
  note: string;
  tone: "emerald" | "indigo" | "neutral" | "negative";
}) {
  const toneClass = {
    emerald: "text-emerald-400 bg-emerald-400/10",
    indigo: "text-indigo-300 bg-indigo-400/10",
    neutral: "text-zinc-300 bg-zinc-700/40",
    negative: "text-rose-300 bg-rose-400/10",
  }[tone];

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#18181b] p-5 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-zinc-700 hover:shadow-lg hover:shadow-black/30">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-zinc-400">{label}</p>
        <span className={`grid size-8 place-items-center rounded-lg ${toneClass}`}>{icon}</span>
      </div>
      <p className="mt-3 flex min-h-9 items-baseline gap-1.5 tabular-nums">
        <span className="truncate text-2xl font-semibold sm:text-3xl tracking-tight text-zinc-50">{value}</span>
        {unit && <span className="text-sm font-medium text-zinc-400">{unit}</span>}
      </p>
      <p className="mt-1.5 min-h-8 text-xs tabular-nums text-zinc-500 sm:min-h-12 lg:min-h-8">{note}</p>
    </div>
  );
}

export function KpiCards({ result, billing }: { result: RoiResult; billing: Billing }) {
  const pb = formatPayback(result.payback);
  const positive = result.netGain > 0;

  return (
    <section aria-label="Key results" className="grid gap-4 sm:grid-cols-3">
      <Kpi
        label="Est. Monthly Savings"
        icon={<Wallet className="size-4" aria-hidden />}
        value={formatUsd(result.grossSavings)}
        note={`${formatUsd(result.grossSavings * 12)} per year in time value`}
        tone="emerald"
      />
      <Kpi
        label="Net Monthly ROI"
        icon={<Percent className="size-4" aria-hidden />}
        value={formatPercent(result.roiPercent)}
        note={`${formatUsd(result.netGain)} net on ${formatUsd(result.softwareCost)} spend`}
        tone={positive ? "indigo" : "negative"}
      />
      <Kpi
        label="Payback Period"
        icon={<Timer className="size-4" aria-hidden />}
        value={pb.value}
        unit={pb.unit}
        note={
          result.payback.kind === "none"
            ? "Savings don't cover the software cost"
            : `to recoup ${formatUsd(result.billingCommitment)} ${billing === "annual" ? "annual" : "monthly"} billing payment`
        }
        tone={result.payback.kind === "none" ? "negative" : "neutral"}
      />
    </section>
  );
}
