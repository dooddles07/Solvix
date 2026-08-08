"use client";

import { motion } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";

/**
 * The polyline is drawn plainly and the card fades in — animating `pathLength`
 * on a <polyline> makes Motion emit a `1px, 1px` dash pattern, which renders
 * the line as dots.
 */
export function Sparkline({
  values,
  label,
  suffix = "",
  className,
}: {
  values: number[];
  label: string;
  suffix?: string;
  className?: string;
}) {
  const { t, d } = useMotionSafe();
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 28 - ((v - min) / span) * 24;
      return `${x},${y}`;
    })
    .join(" ");

  const first = values[0];
  const last = values[values.length - 1];
  const down = last < first;
  const stroke = down ? "var(--color-good)" : "var(--color-brand-300)";

  return (
    <motion.div
      initial={{ opacity: 0, y: d(10) }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={t({ duration: 0.5, ease: [0.16, 1, 0.3, 1] })}
      className={cn("border border-line bg-ink-900 p-4", className)}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="label-mono">{label}</span>
        <span className="font-mono text-[15px] tabular-nums text-paper">
          {last}
          {suffix}
        </span>
      </div>

      <svg
        viewBox="0 0 100 30"
        preserveAspectRatio="none"
        className="mt-3 h-12 w-full"
        aria-hidden="true"
      >
        <polyline
          points={points}
          fill="none"
          stroke={stroke}
          strokeWidth="1.25"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <p className="label-mono mt-1">
        {down ? "↓" : "↑"} from {first}
        {suffix} two weeks ago
      </p>
    </motion.div>
  );
}
