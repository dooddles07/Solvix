"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TOOLS } from "@/lib/seed/tools";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn, formatMs } from "@/lib/utils";

/**
 * Marquee of the eight callable tools. Hover slows it, clicking one opens the
 * actual request and response — the payload is the proof, not the icon.
 */
export function ToolCallStrip() {
  const [open, setOpen] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const { reduced, t, d } = useMotionSafe();

  const selected = TOOLS.find((tool) => tool.id === open);
  const loop = [...TOOLS, ...TOOLS];

  return (
    <div>
      <div
        className="relative overflow-hidden border-y border-line py-4"
        style={{
          maskImage:
            "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)",
          WebkitMaskImage:
            "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)",
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          className={cn("flex w-max gap-2", reduced && "flex-wrap")}
          style={
            reduced
              ? undefined
              : {
                  animation: "solvix-marquee 34s linear infinite",
                  animationPlayState: paused ? "paused" : "running",
                }
          }
        >
          {(reduced ? TOOLS : loop).map((tool, i) => (
            <button
              key={`${tool.id}-${i}`}
              type="button"
              onClick={() => setOpen(open === tool.id ? null : tool.id)}
              className={cn(
                "group flex shrink-0 items-center gap-3 border px-4 py-2.5 transition-colors duration-200",
                open === tool.id
                  ? "border-brand-600 bg-ink-900"
                  : "border-line hover:border-muted-dim",
              )}
            >
              <span className="font-mono text-[12px] text-paper">{tool.id}</span>
              <span className="label-mono">{formatMs(tool.p50)}</span>
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {selected && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={t({ duration: 0.4, ease: [0.16, 1, 0.3, 1] })}
            className="overflow-hidden"
          >
            <div className="grid gap-px bg-line pt-8 md:grid-cols-2">
              <div className="bg-ink-900 p-5">
                <div className="flex items-center justify-between gap-4">
                  <span className="label-mono text-brand-300">what it asks for</span>
                  <span className="label-mono">takes {formatMs(selected.p50)}</span>
                </div>
                <pre className="mt-4 overflow-x-auto font-mono text-[12px] leading-[1.7] text-muted">
                  {`${selected.id}(${JSON.stringify(selected.sampleArgs, null, 2)})`}
                </pre>
              </div>
              <motion.div
                initial={{ opacity: 0, x: d(10) }}
                animate={{ opacity: 1, x: 0 }}
                transition={t({ duration: 0.35, delay: 0.1 })}
                className="bg-ink-900 p-5"
              >
                <span className="label-mono text-brand-300">what comes back</span>
                <pre className="mt-4 overflow-x-auto font-mono text-[12px] leading-[1.7] text-paper">
                  {JSON.stringify(selected.sampleResult, null, 2)}
                </pre>
              </motion.div>
            </div>
            <p className="mt-5 max-w-[62ch] text-[14px] leading-relaxed text-muted">
              {selected.summary} Each assistant only gets a few of these — the
              refunds one can open an invoice, but it can&apos;t price a deal.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {!selected && (
        <p className="mt-6 label-mono">pick one to see what it sends and gets back</p>
      )}
    </div>
  );
}
