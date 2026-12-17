"use client";

import { Check, Download, Link } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface ActionBarProps {
  onExport: () => void;
  onCopyLink: () => Promise<boolean>;
}

export function ActionBar({ onExport, onCopyLink }: ActionBarProps) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleCopy() {
    const ok = await onCopyLink();
    setCopyState(ok ? "copied" : "error");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyState("idle"), 2200);
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-[#18181b] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <p className="text-sm text-zinc-400">
        Share these numbers with your team or finance lead.
      </p>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <button
          type="button"
          onClick={onExport}
          className="flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/60 px-4 py-2.5 text-sm font-medium text-zinc-100 transition-colors hover:bg-zinc-700/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <Download className="size-4" aria-hidden />
          Export Summary (.txt)
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className={`flex min-w-[190px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 ${
            copyState === "copied"
              ? "bg-emerald-500 text-zinc-950"
              : copyState === "error"
                ? "bg-rose-500/90 text-white"
                : "bg-indigo-500 text-white hover:bg-indigo-400"
          }`}
        >
          {copyState === "copied" ? <Check className="size-4" aria-hidden /> : <Link className="size-4" aria-hidden />}
          <span aria-live="polite">
            {copyState === "copied" ? "Link copied!" : copyState === "error" ? "Copy failed" : "Copy Shareable Link"}
          </span>
        </button>
      </div>
    </div>
  );
}
