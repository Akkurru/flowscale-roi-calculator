import { WEEKS_PER_MONTH, formatHours, formatInt, formatUsd, type CalculatorState, type RoiResult } from "@/lib/roi";

export function Breakdown({ state, result }: { state: CalculatorState; result: RoiResult }) {
  const positive = result.netGain >= 0;

  return (
    <section aria-labelledby="breakdown-title" className="rounded-2xl border border-zinc-800 bg-[#18181b] p-5 sm:p-6">
      <h2 id="breakdown-title" className="text-sm font-semibold text-zinc-100">
        Monthly breakdown
      </h2>
      <dl className="mt-4 divide-y divide-zinc-800 text-sm tabular-nums">
        <div className="flex items-start justify-between gap-4 pb-3.5">
          <dt>
            <span className="flex items-center gap-2 text-zinc-200">
              <span aria-hidden className="size-2.5 rounded-sm bg-zinc-500" />
              Gross time value saved
            </span>
            <span className="mt-0.5 block pl-4.5 text-xs text-zinc-500">
              {formatInt(result.hoursSavedPerMonth)} hrs × {formatUsd(state.hourlyCost)}/hr
              {" "}({state.teamSize} people × {formatHours(state.hoursSaved)} hrs/wk × {WEEKS_PER_MONTH.toFixed(2)} wks/mo)
            </span>
          </dt>
          <dd className="font-medium text-zinc-50">{formatUsd(result.grossSavings)}</dd>
        </div>
        <div className="flex items-start justify-between gap-4 py-3.5">
          <dt>
            <span className="flex items-center gap-2 text-zinc-200">
              <span aria-hidden className="size-2.5 rounded-sm bg-[#818cf8]" />
              FlowScale software cost
            </span>
            <span className="mt-0.5 block pl-4.5 text-xs text-zinc-500">
              {state.teamSize} seats × {formatUsd(result.pricePerSeat, !Number.isInteger(result.pricePerSeat))} ·{" "}
              {result.plan.name}, {state.billing}
            </span>
          </dt>
          <dd className="font-medium text-zinc-300">−{formatUsd(result.softwareCost)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 pt-3.5">
          <dt className="flex items-center gap-2 font-semibold text-zinc-100">
            <span aria-hidden className={`size-2.5 rounded-sm ${positive ? "bg-[#10b981]" : "bg-rose-400"}`} />
            Net monthly gain
          </dt>
          <dd className={`text-lg font-semibold ${positive ? "text-emerald-400" : "text-rose-300"}`}>
            {formatUsd(result.netGain)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
