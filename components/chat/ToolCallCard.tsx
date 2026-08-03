"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TOOL_BY_ID } from "@/lib/seed/tools";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn, formatMs } from "@/lib/utils";

/**
 * A tool call as it happens: pending while the call is in flight, then the
 * real arguments and result. Collapsed by default so a long trace stays
 * readable, expandable because the payload is the evidence.
 */
export function ToolCallCard({
  tool,
  args,
  result,
  ms,
}: {
  tool: string;
  args: Record<string, unknown>;
  result?: unknown;
  ms?: number;
}) {
  const [open, setOpen] = useState(false);
  const { t, d } = useMotionSafe();
  const pending = result === undefined;
  const spec = TOOL_BY_ID[tool];

  return (
    <motion.div
      initial={{ opacity: 0, y: d(6) }}
      animate={{ opacity: 1, y: 0 }}
      transition={t({ duration: 0.3, ease: [0.16, 1, 0.3, 1] })}
      className={cn(
        "border bg-ink-900/70",
        pending ? "border-brand-600/50" : "border-line",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 px-3 py-2 text-left"
      >
        <span
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            pending ? "bg-brand-300 animate-live-pulse" : "bg-good",
          )}
        />
        <span className="shrink-0 text-[12.5px] text-paper">
          {spec?.name ?? tool}
        </span>
        <span className="label-mono min-w-0 flex-1 truncate">
          {Object.values(args).map(String).join(" · ")}
        </span>
        <span className="label-mono shrink-0 tabular-nums">
          {pending ? "···" : formatMs(ms ?? spec?.p50 ?? 0)}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && !pending && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={t({ duration: 0.3, ease: [0.16, 1, 0.3, 1] })}
            className="overflow-hidden"
          >
            <pre className="overflow-x-auto border-t border-line-soft px-3 py-3 font-mono text-[11px] leading-[1.7] text-muted">
              {JSON.stringify(result, null, 2)}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
