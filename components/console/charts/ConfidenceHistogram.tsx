"use client";

import { motion } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";
import { BAR, BARS } from "./bar-variants";

export function ConfidenceHistogram({
  buckets,
  threshold,
}: {
  buckets: { from: number; count: number }[];
  threshold: number;
}) {
  const { reduced } = useMotionSafe();
  const max = Math.max(...buckets.map((b) => b.count));

  return (
    <div>
      <motion.div
        className="flex h-44 items-end gap-1.5"
        variants={BARS}
        initial={reduced ? "shown" : "hidden"}
        whileInView="shown"
        viewport={{ once: true, amount: 0.1 }}
      >
        {buckets.map((b) => {
          const below = b.from < threshold;
          return (
            <div key={b.from} className="group relative flex h-full flex-1 items-end">
              <motion.div
                variants={BAR}
                className={cn(
                  "w-full origin-bottom",
                  below ? "bg-warn/70" : "bg-brand-600",
                )}
                /* Floor keeps the small buckets visible rather than sub-pixel. */
                style={{ height: `max(3px, ${(b.count / max) * 100}%)` }}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap border border-line bg-ink-800 px-2 py-1 font-mono text-[10.5px] text-paper group-hover:block">
                {b.count.toLocaleString("en-US")} chats
              </span>
            </div>
          );
        })}
      </motion.div>

      <div className="mt-2 flex gap-1.5">
        {buckets.map((b) => (
          <span key={b.from} className="label-mono flex-1 text-center">
            {Math.round(b.from * 100)}
          </span>
        ))}
      </div>

      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span className="label-mono flex items-center gap-2">
          <span className="size-2 bg-warn/70" />
          below your {Math.round(threshold * 100)}% cut-off — a person takes these
        </span>
        <span className="label-mono flex items-center gap-2">
          <span className="size-2 bg-brand-600" />
          answered by the AI
        </span>
      </p>
    </div>
  );
}
