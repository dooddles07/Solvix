"use client";

import { motion } from "motion/react";
import { ESCALATION_THRESHOLD } from "@/lib/chat/events";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn, confidenceTone } from "@/lib/utils";

const TONE = {
  good: "bg-good",
  warn: "bg-warn",
  alert: "bg-alert",
} as const;

const TEXT = {
  good: "text-good",
  warn: "text-warn",
  alert: "text-alert",
} as const;

/**
 * Confidence with the escalation threshold drawn on it. A bare number does not
 * tell you whether it is good — the tick does.
 */
export function ConfidenceMeter({
  value,
  className,
  showLabel = true,
}: {
  value: number;
  className?: string;
  showLabel?: boolean;
}) {
  const { t } = useMotionSafe();
  const tone = confidenceTone(value);

  return (
    <div className={cn("flex items-center gap-3", className)}>
      {showLabel && <span className="label-mono">how sure</span>}
      <div className="relative h-1 w-24 shrink-0 bg-ink-700">
        <motion.div
          className={cn("h-full origin-left", TONE[tone])}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: value }}
          transition={t({ duration: 0.7, ease: [0.16, 1, 0.3, 1] })}
          style={{ width: "100%" }}
        />
        <span
          aria-hidden="true"
          className="absolute -top-1 h-3 w-px bg-muted-dim"
          style={{ left: `${ESCALATION_THRESHOLD * 100}%` }}
        />
      </div>
      <span className={cn("font-mono text-[11px] tabular-nums", TEXT[tone])}>
        {Math.round(value * 100)}%
      </span>
    </div>
  );
}
