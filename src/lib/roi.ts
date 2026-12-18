// Pure, framework-free pricing + ROI math for the FlowScale calculator.
// Every function here is total: any input (including NaN, Infinity or junk
// query params) produces finite, displayable output.

export type PlanId = "starter" | "growth" | "enterprise";
export type Billing = "monthly" | "annual";

export interface CalculatorState {
  teamSize: number;
  hourlyCost: number;
  hoursSaved: number;
  plan: PlanId;
  billing: Billing;
}

export interface Plan {
  id: PlanId;
  name: string;
  /** List price per seat per month, billed monthly. */
  seatPrice: number;
  tagline: string;
}

export const PLANS: readonly Plan[] = [
  { id: "starter", name: "Starter", seatPrice: 19, tagline: "Core automations, 5 workflows" },
  { id: "growth", name: "Growth", seatPrice: 39, tagline: "Unlimited workflows, integrations" },
  { id: "enterprise", name: "Enterprise", seatPrice: 69, tagline: "SSO, audit logs, priority SLA" },
];

export const ANNUAL_DISCOUNT = 0.2;
export const WEEKS_PER_MONTH = 52 / 12;
export const DAYS_PER_MONTH = 365 / 12;

export interface SliderSpec {
  min: number;
  max: number;
  step: number;
  default: number;
}

export const LIMITS = {
  teamSize: { min: 5, max: 250, step: 1, default: 35 },
  hourlyCost: { min: 15, max: 150, step: 1, default: 45 },
  hoursSaved: { min: 1, max: 20, step: 0.5, default: 5 },
} as const satisfies Record<string, SliderSpec>;

export const DEFAULT_STATE: CalculatorState = {
  teamSize: LIMITS.teamSize.default,
  hourlyCost: LIMITS.hourlyCost.default,
  hoursSaved: LIMITS.hoursSaved.default,
  plan: "growth",
  billing: "monthly",
};

export function getPlan(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[1];
}

/** Effective per-seat monthly price after any billing discount. */
export function seatPrice(plan: Plan, billing: Billing): number {
  return billing === "annual" ? plan.seatPrice * (1 - ANNUAL_DISCOUNT) : plan.seatPrice;
}

/** Clamp to range and snap to step; falls back to the default for non-finite input. */
export function sanitize(value: unknown, spec: SliderSpec): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return spec.default;
  const clamped = Math.min(spec.max, Math.max(spec.min, n));
  const snapped = Math.round((clamped - spec.min) / spec.step) * spec.step + spec.min;
  // Avoid float dust like 5.500000001 from the step arithmetic.
  return Number(snapped.toFixed(4));
}

export type Payback =
  | { kind: "none" }
  | { kind: "days"; days: number };

export interface RoiResult {
  plan: Plan;
  pricePerSeat: number;
  /** Value of hours saved per month (also the monthly cost of that manual work today). */
  grossSavings: number;
  /** Monthly software cost (annual billing amortized per month). */
  softwareCost: number;
  netGain: number;
  /** Net gain as a percentage of software cost. */
  roiPercent: number;
  hoursSavedPerMonth: number;
  /** Amount paid up front for one billing period. */
  billingCommitment: number;
  payback: Payback;
}

function finite(n: number): number {
  return Number.isFinite(n) ? n : 0;
}

export function calculate(input: CalculatorState): RoiResult {
  const teamSize = sanitize(input.teamSize, LIMITS.teamSize);
  const hourlyCost = sanitize(input.hourlyCost, LIMITS.hourlyCost);
  const hoursSaved = sanitize(input.hoursSaved, LIMITS.hoursSaved);
  const plan = getPlan(input.plan);
  const billing: Billing = input.billing === "annual" ? "annual" : "monthly";

  const pricePerSeat = seatPrice(plan, billing);
  const hoursSavedPerMonth = finite(teamSize * hoursSaved * WEEKS_PER_MONTH);
  const grossSavings = finite(hoursSavedPerMonth * hourlyCost);
  const softwareCost = finite(teamSize * pricePerSeat);
  const netGain = grossSavings - softwareCost;
  const roiPercent = softwareCost > 0 ? finite((netGain / softwareCost) * 100) : 0;

  const billingCommitment = billing === "annual" ? softwareCost * 12 : softwareCost;
  const dailySavings = grossSavings / DAYS_PER_MONTH;

  // Payback = days of accumulated savings needed to cover one billing period's
  // payment. If savings never exceed cost, there is no payback.
  const payback: Payback =
    netGain > 0 && dailySavings > 0
      ? { kind: "days", days: finite(billingCommitment / dailySavings) }
      : { kind: "none" };

  return {
    plan,
    pricePerSeat,
    grossSavings,
    softwareCost,
    netGain,
    roiPercent,
    hoursSavedPerMonth,
    billingCommitment,
    payback,
  };
}

// ---------- Formatting ----------

const usd0 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const usd2 = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatUsd(n: number, cents = false): string {
  const v = finite(n);
  // Avoid "-$0".
  const safe = Math.abs(v) < (cents ? 0.005 : 0.5) ? 0 : v;
  return (cents ? usd2 : usd0).format(safe);
}

export function formatCompactUsd(n: number): string {
  const v = finite(n);
  const a = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (a >= 1_000_000) return `${sign}$${(a / 1_000_000).toFixed(a >= 10_000_000 ? 0 : 1)}M`;
  if (a >= 1_000) return `${sign}$${(a / 1_000).toFixed(a >= 100_000 ? 0 : 1)}k`;
  return `${sign}$${Math.round(a)}`;
}

export function formatInt(n: number): string {
  return int.format(finite(n));
}

export function formatPercent(n: number): string {
  const v = Math.round(finite(n));
  return `${v > 0 ? "+" : ""}${int.format(v)}%`;
}

export function formatHours(n: number): string {
  const v = finite(n);
  return Number.isInteger(v) ? `${v}` : v.toFixed(1);
}

export function formatPayback(p: Payback): { value: string; unit: string } {
  if (p.kind === "none") return { value: "—", unit: "no payback" };
  const days = Math.max(1, Math.ceil(p.days));
  if (days < 14) return { value: String(days), unit: days === 1 ? "day" : "days" };
  const weeks = p.days / 7;
  return { value: weeks < 10 ? weeks.toFixed(1) : String(Math.round(weeks)), unit: "weeks" };
}

// ---------- URL state ----------

const PLAN_IDS: readonly PlanId[] = ["starter", "growth", "enterprise"];

export function stateFromParams(params: { get(key: string): string | null }): CalculatorState {
  const read = (key: string, spec: SliderSpec) => {
    const raw = params.get(key);
    return raw === null || raw.trim() === "" ? spec.default : sanitize(raw, spec);
  };
  const plan = params.get("plan");
  return {
    teamSize: read("team", LIMITS.teamSize),
    hourlyCost: read("rate", LIMITS.hourlyCost),
    hoursSaved: read("hours", LIMITS.hoursSaved),
    plan: PLAN_IDS.includes(plan as PlanId) ? (plan as PlanId) : DEFAULT_STATE.plan,
    billing: params.get("billing") === "annual" ? "annual" : "monthly",
  };
}

export function stateToQuery(s: CalculatorState): string {
  return new URLSearchParams({
    team: String(s.teamSize),
    rate: String(s.hourlyCost),
    hours: String(s.hoursSaved),
    plan: s.plan,
    billing: s.billing,
  }).toString();
}

export function isDefaultState(s: CalculatorState): boolean {
  return (
    s.teamSize === DEFAULT_STATE.teamSize &&
    s.hourlyCost === DEFAULT_STATE.hourlyCost &&
    s.hoursSaved === DEFAULT_STATE.hoursSaved &&
    s.plan === DEFAULT_STATE.plan &&
    s.billing === DEFAULT_STATE.billing
  );
}

// ---------- Export ----------

export function buildSummaryText(s: CalculatorState, r: RoiResult, link: string): string {
  const pb = formatPayback(r.payback);
  const line = (label: string, value: string) => `${label.padEnd(30, ".")} ${value}`;
  return [
    "FlowScale — Cost & ROI Summary",
    "==============================",
    `Generated: ${new Date().toLocaleString("en-US")}`,
    "",
    "INPUTS",
    line("Team size", `${s.teamSize} employees`),
    line("Avg. hourly cost", `${formatUsd(s.hourlyCost)}/hr`),
    line("Hours saved / employee / week", `${formatHours(s.hoursSaved)} hrs`),
    line("Plan", `${r.plan.name} (${formatUsd(r.pricePerSeat, true)}/seat/mo)`),
    line("Billing", s.billing === "annual" ? `Annual (${ANNUAL_DISCOUNT * 100}% off)` : "Monthly"),
    "",
    "MONTHLY RESULTS",
    line("Hours saved", `${formatInt(r.hoursSavedPerMonth)} hrs`),
    line("Gross time value saved", formatUsd(r.grossSavings)),
    line("Software cost", `-${formatUsd(r.softwareCost)}`),
    line("Net monthly gain", formatUsd(r.netGain)),
    line("Net ROI", formatPercent(r.roiPercent)),
    line("Payback period", r.payback.kind === "none" ? "No payback" : `${pb.value} ${pb.unit}`),
    "",
    "ANNUALIZED",
    line("Net annual gain", formatUsd(r.netGain * 12)),
    "",
    `Shareable link: ${link}`,
    "",
    "Estimates assume 52 work weeks/year. Payback = days of savings needed",
    "to cover one billing-period payment.",
    "",
  ].join("\n");
}
