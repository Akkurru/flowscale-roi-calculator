"use client";

import { Check, ClipboardCopy, Download, Link, Printer } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ActionBarProps {
  onExport: () => void;
  onCopyLink: () => Promise<boolean>;
  onCopySummary: () => Promise<boolean>;
  onPrint: () => void;
}

type Feedback = "idle" | "copied" | "error";

/** Runs an async copy action and exposes brief "copied / failed" feedback. */
function useCopyFeedback(action: () => Promise<boolean>) {
  const [state, setState] = useState<Feedback>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function run() {
    const ok = await action();
    setState(ok ? "copied" : "error");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2200);
  }

  return [state, run] as const;
}

const secondaryBtn =
  "flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/60 px-4 py-2.5 text-sm font-medium text-zinc-100 transition-colors hover:bg-zinc-700/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400";

export function ActionBar({ onExport, onCopyLink, onCopySummary, onPrint }: ActionBarProps) {
  const [linkState, copyLink] = useCopyFeedback(onCopyLink);
  const [summaryState, copySummary] = useCopyFeedback(onCopySummary);

  return (
    <div className="print-hidden flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-[#18181b] p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
      <p className="text-sm text-zinc-400">Share these numbers with your team or finance lead.</p>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap lg:justify-end">
        <button
          type="button"
          onClick={copySummary}
          className={`${secondaryBtn} sm:min-w-[160px] ${
            summaryState === "copied"
              ? "!border-emerald-400/50 !bg-emerald-400/10 !text-emerald-300"
              : summaryState === "error"
                ? "!border-rose-400/50 !bg-rose-400/10 !text-rose-300"
                : ""
          }`}
        >
          {summaryState === "copied" ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <ClipboardCopy className="size-4" aria-hidden />
          )}
          <span aria-live="polite">
            {summaryState === "copied" ? "Copied!" : summaryState === "error" ? "Copy failed" : "Copy Summary"}
          </span>
        </button>
        <button type="button" onClick={onPrint} className={secondaryBtn}>
          <Printer className="size-4" aria-hidden />
          Print / PDF
        </button>
        <button type="button" onClick={onExport} className={secondaryBtn}>
          <Download className="size-4" aria-hidden />
          Export (.txt)
        </button>
        <button
          type="button"
          onClick={copyLink}
          className={`flex min-w-[170px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 ${
            linkState === "copied"
              ? "bg-emerald-500 text-zinc-950"
              : linkState === "error"
                ? "bg-rose-500/90 text-white"
                : "bg-indigo-500 text-white hover:bg-indigo-400"
          }`}
        >
          {linkState === "copied" ? <Check className="size-4" aria-hidden /> : <Link className="size-4" aria-hidden />}
          <span aria-live="polite">
            {linkState === "copied" ? "Link copied!" : linkState === "error" ? "Copy failed" : "Copy Shareable Link"}
          </span>
        </button>
      </div>
    </div>
  );
}
