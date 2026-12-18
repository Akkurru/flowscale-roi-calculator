"use client";

import { Check, Link } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Copies the current shareable URL and shows brief "Copied!" feedback. */
export function CopyLinkButton({ onCopy }: { onCopy: () => Promise<boolean> }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleClick() {
    const ok = await onCopy();
    setState(ok ? "copied" : "error");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  const label = state === "copied" ? "Copied!" : state === "error" ? "Failed" : "Copy Link";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={state === "idle" ? "Copy shareable link" : label}
      className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 sm:min-w-[7.5rem] ${
        state === "copied"
          ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-300"
          : state === "error"
            ? "border-rose-400/50 bg-rose-400/10 text-rose-300"
            : "border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/60 hover:text-zinc-50"
      }`}
    >
      {state === "copied" ? <Check className="size-4" aria-hidden /> : <Link className="size-4" aria-hidden />}
      <span aria-live="polite" className={state === "idle" ? "hidden sm:inline" : "inline"}>
        {label}
      </span>
    </button>
  );
}
