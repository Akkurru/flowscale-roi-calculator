"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { formatCompactUsd, formatUsd, type RoiResult } from "@/lib/roi";

// Validated (dark, on #18181b) categorical pair + a neutral context gray.
const COLORS = {
  manual: "#71717a", // zinc-500 — "before" baseline is context, not a series hue
  software: "#818cf8", // indigo-400
  saved: "#10b981", // emerald-500
} as const;

interface Segment {
  key: keyof typeof COLORS;
  label: string;
  value: number;
}

interface Column {
  id: "before" | "with";
  title: string;
  caption: string;
  shortTitle: string;
  shortCaption: string;
  segments: Segment[];
  geo: number[];
  topLabel: string;
}

const HEIGHT = 280;
const PAD = { top: 28, right: 12, bottom: 48, left: 52 };
const NARROW = 420; // below this chart width use compact labels/padding
const GAP = 2; // surface gap between stacked fills
const RADIUS = 4;
const MIN_SEG_H = 6; // min px height so a tiny segment never vanishes

function niceCeil(v: number): number {
  if (!(v > 0) || !Number.isFinite(v)) return 1;
  const exp = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / exp;
  const step = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return step * exp;
}

/** Rect path with only the top corners rounded (data end), flat at the baseline. */
function topRoundedRect(x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h));
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

const TWEEN_MS = 520;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Animates values from their previous on-screen state to `target`, but only when
 * `triggerKey` changes (first load, plan, billing). Plain target changes (slider
 * drags) pass straight through, so dragging stays instant and lag-free.
 */
function useKeyedTween(target: number[], triggerKey: string): number[] {
  const [tween, setTween] = useState(() => ({ key: triggerKey, from: target.map(() => 0), p: 0 }));

  const eased = easeOutCubic(tween.p);
  const shown = target.map((t, i) => {
    const from = tween.from[i] ?? 0;
    return tween.p >= 1 ? t : from + (t - from) * eased;
  });

  if (tween.key !== triggerKey) {
    // Restart from whatever is currently on screen (adjust-state-during-render pattern).
    setTween({ key: triggerKey, from: shown, p: 0 });
  }

  useEffect(() => {
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    const step = (now: number) => {
      const p = reduce ? 1 : Math.min(1, (now - start) / TWEEN_MS);
      setTween((s) => (s.key === triggerKey ? { ...s, p } : s));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [triggerKey]);

  return shown;
}

export function ComparisonChart({ result, plan, billing }: { result: RoiResult; plan: string; billing: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  const [active, setActive] = useState<Column["id"] | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measured = Math.round(el.getBoundingClientRect().width);
    if (measured > 0) setWidth(measured);
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const saved = Math.max(0, result.netGain);
  // Geometry uses tweened values; labels/tooltips keep the true values.
  const [gGross, gSoftware, gSaved] = useKeyedTween([result.grossSavings, result.softwareCost, saved], `${plan}:${billing}`);
  const columns: Column[] = [
    {
      id: "before",
      title: "Before FlowScale",
      shortTitle: "Before",
      caption: "Manual work cost",
      shortCaption: "Manual cost",
      segments: [{ key: "manual", label: "Manual work cost", value: result.grossSavings }],
      geo: [gGross],
      topLabel: formatCompactUsd(result.grossSavings),
    },
    {
      id: "with",
      title: "With FlowScale",
      shortTitle: "With FlowScale",
      caption: "Software + value saved",
      shortCaption: "Software + saved",
      segments: [
        { key: "software", label: "Software cost", value: result.softwareCost },
        { key: "saved", label: "Net value saved", value: saved },
      ],
      geo: [gSoftware, gSaved],
      topLabel: formatCompactUsd(result.softwareCost + saved),
    },
  ];

  const narrow = width < NARROW;
  const padLeft = narrow ? 44 : PAD.left;
  const plotW = Math.max(120, width - padLeft - PAD.right);
  const plotH = HEIGHT - PAD.top - PAD.bottom;
  const maxTotal = Math.max(...columns.map((c) => c.segments.reduce((s, seg) => s + seg.value, 0)), 1);
  const yMax = niceCeil(maxTotal * 1.05);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * yMax);
  const y = (v: number) => PAD.top + plotH - (Math.max(0, v) / yMax) * plotH;

  const barW = Math.min(112, plotW * 0.3);
  const centers = [padLeft + plotW * 0.26, padLeft + plotW * 0.74];

  return (
    <section aria-labelledby="chart-title" className="rounded-2xl border border-zinc-800 bg-[#18181b] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="chart-title" className="text-sm font-semibold text-zinc-100">
            Monthly cost comparison
          </h2>
          <p className="mt-1 text-xs text-zinc-400">What your team&apos;s automatable hours cost today vs. with FlowScale</p>
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-zinc-300" aria-label="Legend">
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: COLORS.manual }} />
            Manual work cost
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: COLORS.software }} />
            Software cost
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: COLORS.saved }} />
            Net value saved
          </li>
        </ul>
      </div>

      <div ref={wrapRef} className="relative mt-5 w-full" onMouseLeave={() => setActive(null)}>
        <svg
          width={width}
          height={HEIGHT}
          viewBox={`0 0 ${width} ${HEIGHT}`}
          className="block max-w-full select-none"
          aria-hidden
        >
          {/* Grid + y axis */}
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={padLeft}
                x2={padLeft + plotW}
                y1={y(t)}
                y2={y(t)}
                stroke={t === 0 ? "#52525b" : "#27272a"}
                strokeWidth={1}
                strokeDasharray={t === 0 ? undefined : "2 4"}
              />
              <text
                x={padLeft - 8}
                y={y(t)}
                dy="0.32em"
                textAnchor="end"
                className="fill-zinc-500 text-[11px] tabular-nums"
              >
                {formatCompactUsd(t)}
              </text>
            </g>
          ))}

          {columns.map((col, i) => {
            const cx = centers[i];
            const x = cx - barW / 2;
            const dim = active !== null && active !== col.id;
            const visible = col.segments
              .map((s, k) => ({ ...s, value: col.geo[k] }))
              .filter((s, k) => col.segments[k].value > 0 || s.value > 0.01);
            let acc = 0;
            let lift = 0; // extra px added by min-height so stacked segments stay contiguous
            const total = col.geo.reduce((s, v) => s + v, 0);

            return (
              <g key={col.id} style={{ opacity: dim ? 0.45 : 1, transition: "opacity 150ms" }}>
                {visible.map((seg, j) => {
                  const isTop = j === visible.length - 1;
                  const y0 = y(acc) - lift;
                  acc += seg.value;
                  const y1 = y(acc) - lift;
                  // Leave a 2px surface gap above any segment that has another stacked on it.
                  const natural = Math.max(0, y0 - y1 - (isTop ? 0 : GAP));
                  // Tiny non-top segments (software cost) keep a minimum visible height.
                  const tiny = !isTop && seg.value > 0 && natural < MIN_SEG_H;
                  const h = tiny ? MIN_SEG_H : natural;
                  const extra = h - natural;
                  const top = (isTop ? y1 : y1 + GAP) - extra;
                  lift += extra;
                  const showInner = h >= 22 && seg.key === "saved";
                  return (
                    <g key={seg.key}>
                      <path
                        d={isTop ? topRoundedRect(x, top, barW, h, RADIUS) : `M${x},${top}h${barW}v${h}h${-barW}Z`}
                        fill={COLORS[seg.key]}
                      />
                      {tiny && (
                        <text
                          x={x + barW + 8}
                          y={top + h / 2}
                          dy="0.32em"
                          className="fill-indigo-300 text-[11px] font-medium tabular-nums"
                        >
                          Software {formatCompactUsd(result.softwareCost)}
                        </text>
                      )}
                      {showInner && (
                        <text
                          x={cx}
                          y={top + h / 2}
                          dy="0.32em"
                          textAnchor="middle"
                          className="fill-zinc-950 text-[11px] font-semibold tabular-nums"
                        >
                          +{formatCompactUsd(seg.value)}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Value label above the bar */}
                <text
                  x={cx}
                  y={y(total) - lift - 8}
                  textAnchor="middle"
                  className="fill-zinc-100 text-[12px] font-semibold tabular-nums"
                >
                  {col.topLabel}
                </text>

                {/* Category labels */}
                <text x={cx} y={PAD.top + plotH + 20} textAnchor="middle" className="fill-zinc-200 text-[12px] font-medium">
                  {narrow ? col.shortTitle : col.title}
                </text>
                <text x={cx} y={PAD.top + plotH + 36} textAnchor="middle" className="fill-zinc-500 text-[11px]">
                  {narrow ? col.shortCaption : col.caption}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hit targets (larger than the marks), keyboard-focusable */}
        {columns.map((col, i) => {
          const hitW = Math.min(plotW / 2, barW + 48);
          return (
            <button
              key={col.id}
              type="button"
              aria-label={`${col.title}: ${col.segments.map((s) => `${s.label} ${formatUsd(s.value)}`).join(", ")}`}
              onMouseEnter={() => setActive(col.id)}
              onFocus={() => setActive(col.id)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(col.id)}
              className="absolute cursor-default rounded-lg focus-visible:outline-2 focus-visible:outline-indigo-400"
              style={{ left: centers[i] - hitW / 2, top: PAD.top - 20, width: hitW, height: plotH + 20 }}
            />
          );
        })}

        {active && (
          <ChartTooltip
            column={columns.find((c) => c.id === active)!}
            x={centers[columns.findIndex((c) => c.id === active)]}
            containerWidth={width}
            netGain={result.netGain}
          />
        )}
      </div>

      {/* Table view for screen readers */}
      <table className="sr-only">
        <caption>Monthly cost comparison</caption>
        <thead>
          <tr>
            <th scope="col">Scenario</th>
            <th scope="col">Manual work cost</th>
            <th scope="col">Software cost</th>
            <th scope="col">Net value saved</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Before FlowScale</th>
            <td>{formatUsd(result.grossSavings)}</td>
            <td>{formatUsd(0)}</td>
            <td>{formatUsd(0)}</td>
          </tr>
          <tr>
            <th scope="row">With FlowScale</th>
            <td>{formatUsd(0)}</td>
            <td>{formatUsd(result.softwareCost)}</td>
            <td>{formatUsd(result.netGain)}</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

function ChartTooltip({
  column,
  x,
  containerWidth,
  netGain,
}: {
  column: Column;
  x: number;
  containerWidth: number;
  netGain: number;
}) {
  const W = 208;
  const left = Math.min(Math.max(0, x - W / 2), Math.max(0, containerWidth - W));
  const rows = column.segments;

  return (
    <div
      role="status"
      className="pointer-events-none absolute top-0 z-10 rounded-xl border border-zinc-700 bg-zinc-900/95 p-3 text-xs shadow-xl shadow-black/40 backdrop-blur"
      style={{ left, width: W }}
    >
      <p className="mb-2 font-semibold text-zinc-100">{column.title}</p>
      <ul className="space-y-1.5 tabular-nums">
        {rows.map((s) => (
          <li key={s.key} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <span aria-hidden className="size-2 rounded-sm" style={{ background: COLORS[s.key] }} />
              {s.label}
            </span>
            <span className="font-medium text-zinc-100">{formatUsd(s.value)}</span>
          </li>
        ))}
        {column.id === "with" && netGain < 0 && (
          <li className="flex items-center justify-between gap-3 border-t border-zinc-800 pt-1.5">
            <span className="text-rose-300">Net loss</span>
            <span className="font-medium text-rose-300">{formatUsd(netGain)}</span>
          </li>
        )}
      </ul>
    </div>
  );
}
