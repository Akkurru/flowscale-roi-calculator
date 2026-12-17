"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import type { SliderSpec } from "@/lib/roi";

interface SliderInputProps {
  label: string;
  icon: ReactNode;
  value: number;
  spec: SliderSpec;
  onChange: (v: number) => void;
  /** Formats the big value readout and the aria-valuetext. */
  format: (v: number) => string;
  /** Formats the min/max captions under the track. */
  formatBound?: (v: number) => string;
}

export function SliderInput({ label, icon, value, spec, onChange, format, formatBound = format }: SliderInputProps) {
  const id = useId();
  const pct = ((value - spec.min) / (spec.max - spec.min)) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={id} className="flex items-center gap-2 text-sm font-medium text-zinc-300">
          <span className="text-zinc-500">{icon}</span>
          {label}
        </label>
        <output htmlFor={id} className="text-xl font-semibold tabular-nums tracking-tight text-zinc-50">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={value}
        aria-valuetext={format(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="fs-range"
        style={{ "--fill": `${Math.min(100, Math.max(0, pct))}%` } as CSSProperties}
      />
      <div className="flex justify-between text-xs tabular-nums text-zinc-500">
        <span>{formatBound(spec.min)}</span>
        <span>{formatBound(spec.max)}</span>
      </div>
    </div>
  );
}
