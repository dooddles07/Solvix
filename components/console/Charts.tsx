"use client";

import { useState } from "react";
import { motion, type Variants } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";

const SERIES = [
  { key: "web", label: "Web chat", color: "var(--color-brand-600)" },
  { key: "email", label: "Email", color: "var(--color-brand-400)" },
  { key: "whatsapp", label: "WhatsApp", color: "var(--color-brand-300)" },
  { key: "messenger", label: "Messenger", color: "var(--color-muted-dim)" },
] as const;

type Row = { day: string; web: number; email: number; whatsapp: number; messenger: number };

/**
 * `whileInView` is placed on the chart container, never on the bars.
 * A bar at scaleY(0) has a zero-height box, which IntersectionObserver does not
 * report as visible — putting the trigger on the bar itself deadlocks and the
 * chart silently renders blank.
 */
const BARS: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.03 } },
};

const BAR: Variants = {
  hidden: { scaleY: 0, opacity: 0 },
  shown: { scaleY: 1, opacity: 1, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
};

export function VolumeChart({ data }: { data: Row[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const { reduced } = useMotionSafe();

  const totals = data.map((d) => d.web + d.email + d.whatsapp + d.messenger);
  const max = Math.max(...totals);

  return (
    <div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-2">
            <span className="size-2" style={{ background: s.color }} />
            <span className="label-mono">{s.label}</span>
          </span>
        ))}
      </div>

      <motion.div
        className="mt-5 flex h-52 items-end gap-1.5"
        variants={BARS}
        initial={reduced ? "shown" : "hidden"}
        whileInView="shown"
        viewport={{ once: true, amount: 0.1 }}
      >
        {data.map((row, i) => (
          <div
            key={row.day}
            className="group relative flex h-full min-w-0 flex-1 flex-col justify-end gap-px"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            {SERIES.map((s) => (
              <motion.div
                key={s.key}
                variants={BAR}
                className="origin-bottom"
                style={{
                  height: `${(row[s.key] / max) * 100}%`,
                  background: s.color,
                  opacity: hover === null || hover === i ? 1 : 0.35,
                }}
              />
            ))}

            {hover === i && (
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap border border-line bg-ink-800 px-2.5 py-1.5">
                <span className="font-mono text-[11px] text-paper">
                  {totals[i].toLocaleString("en-US")}
                </span>
                <span className="label-mono ml-2">{row.day} Jul</span>
              </div>
            )}
          </div>
        ))}
      </motion.div>

      <div className="mt-2 flex gap-1.5">
        {data.map((row) => (
          <span key={row.day} className="label-mono min-w-0 flex-1 text-center">
            {row.day}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Small trend line. The polyline is drawn plainly and the card fades in —
 * animating `pathLength` on a <polyline> makes Motion emit a `1px, 1px` dash
 * pattern, which renders the line as dots.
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
