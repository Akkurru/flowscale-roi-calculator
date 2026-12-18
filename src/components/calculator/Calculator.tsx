"use client";

import { Clock, DollarSign, Users } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_STATE,
  LIMITS,
  buildSummaryText,
  calculate,
  formatHours,
  formatUsd,
  isDefaultState,
  sanitize,
  stateFromParams,
  stateToQuery,
  type CalculatorState,
} from "@/lib/roi";
import { ActionBar } from "./ActionBar";
import { Assumptions } from "./Assumptions";
import { Breakdown } from "./Breakdown";
import { ComparisonChart } from "./ComparisonChart";
import { Header } from "./Header";
import { KpiCards } from "./KpiCards";
import { PlanSelector } from "./PlanSelector";
import { SliderInput } from "./SliderInput";

function shareUrl(state: CalculatorState): string {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}?${stateToQuery(state)}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the legacy path (e.g. insecure context / permissions)
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function Calculator() {
  const searchParams = useSearchParams();
  // URL is read once on load; afterwards local state is the source of truth.
  const [state, setState] = useState<CalculatorState>(() => stateFromParams(searchParams));
  const result = useMemo(() => calculate(state), [state]);
  const atDefaults = isDefaultState(state);

  // Keep the address bar in sync so a plain browser "copy URL" also restores state.
  useEffect(() => {
    const query = atDefaults ? "" : `?${stateToQuery(state)}`;
    const next = `${window.location.pathname}${query}`;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, "", next);
    }
  }, [state, atDefaults]);

  const update = useCallback(<K extends keyof CalculatorState>(key: K, value: CalculatorState[K]) => {
    setState((s) => ({ ...s, [key]: value }));
  }, []);

  const handleExport = useCallback(() => {
    const text = buildSummaryText(state, result, shareUrl(state));
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `flowscale-roi-${state.teamSize}-seats-${result.plan.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }, [state, result]);

  const handleCopy = useCallback(() => copyText(shareUrl(state)), [state]);
  const handleCopySummary = useCallback(
    () => copyText(buildSummaryText(state, result, shareUrl(state))),
    [state, result],
  );
  const handlePrint = useCallback(() => window.print(), []);

  return (
    <>
      <Header
        billing={state.billing}
        onBillingChange={(b) => update("billing", b)}
        onReset={() => setState(DEFAULT_STATE)}
        onCopyLink={handleCopy}
        resetDisabled={atDefaults}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-10 sm:px-6 lg:px-8 lg:pb-14 lg:pt-12">
        <div className="fs-enter mb-8 max-w-2xl">
          <h1 className="scroll-mt-24 text-2xl font-semibold leading-tight tracking-tight text-zinc-50 sm:text-3xl">
            What is manual work costing your team?
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
            Adjust the inputs to estimate how much time value FlowScale returns each month, and how quickly it pays for
            itself.
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] xl:gap-8">
          {/* Inputs */}
          <section
            aria-label="Inputs"
            className="fs-enter space-y-8 rounded-2xl border border-zinc-800 bg-[#18181b] p-5 [--fs-delay:80ms] sm:p-6 lg:sticky lg:top-24"
          >
            <SliderInput
              label="Team size"
              icon={<Users className="size-4" aria-hidden />}
              value={state.teamSize}
              spec={LIMITS.teamSize}
              onChange={(v) => update("teamSize", sanitize(v, LIMITS.teamSize))}
              format={(v) => `${v} ${v === 1 ? "employee" : "employees"}`}
              formatBound={(v) => String(v)}
            />
            <SliderInput
              label="Avg. hourly cost"
              icon={<DollarSign className="size-4" aria-hidden />}
              value={state.hourlyCost}
              spec={LIMITS.hourlyCost}
              onChange={(v) => update("hourlyCost", sanitize(v, LIMITS.hourlyCost))}
              format={(v) => `${formatUsd(v)}/hr`}
              formatBound={(v) => formatUsd(v)}
            />
            <SliderInput
              label="Hours saved / employee / week"
              icon={<Clock className="size-4" aria-hidden />}
              value={state.hoursSaved}
              spec={LIMITS.hoursSaved}
              onChange={(v) => update("hoursSaved", sanitize(v, LIMITS.hoursSaved))}
              format={(v) => `${formatHours(v)} hrs`}
              formatBound={(v) => `${v} hrs`}
            />
            <div className="border-t border-zinc-800 pt-6">
              <PlanSelector value={state.plan} billing={state.billing} onChange={(p) => update("plan", p)} />
            </div>
          </section>

          {/* Results */}
          <div className="min-w-0 space-y-6">
            <div className="fs-enter [--fs-delay:140ms]">
              <KpiCards result={result} billing={state.billing} />
            </div>
            <div className="fs-enter [--fs-delay:220ms]">
              <ComparisonChart result={result} plan={state.plan} billing={state.billing} />
            </div>
            <div className="fs-enter [--fs-delay:300ms]">
              <Breakdown state={state} result={result} />
            </div>
            <div className="fs-enter [--fs-delay:340ms]">
              <Assumptions state={state} result={result} />
            </div>
            <div className="fs-enter [--fs-delay:380ms]">
              <ActionBar
                onExport={handleExport}
                onCopyLink={handleCopy}
                onCopySummary={handleCopySummary}
                onPrint={handlePrint}
              />
            </div>
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-7xl px-4 pb-8 text-xs text-zinc-600 sm:px-6 lg:px-8">
        Estimates only. Assumes 52 work weeks per year; annual billing shown as a monthly equivalent.
        {state.teamSize * state.hoursSaved * 4 > 2000 && (
          <span className="mt-1 block text-zinc-500">
            Large inputs: assumes every saved hour is fully reclaimed, which is optimistic at this scale. Treat the
            result as an upper bound.
          </span>
        )}
      </footer>
    </>
  );
}
