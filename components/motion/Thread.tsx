"use client";

import { useId } from "react";
import { useMotionSafe } from "./useMotionSafe";

/**
 * Shared gradient + glow defs. Drop once per <svg>. The blue->cyan gradient is
 * the system's only decorative gradient and it exclusively means "live".
 */
export function SignalDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-signal`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#2068e0" stopOpacity="0" />
        <stop offset="35%" stopColor="#2068e0" />
        <stop offset="100%" stopColor="#28b8d8" />
      </linearGradient>
      <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#2068e0" />
        <stop offset="100%" stopColor="#28b8d8" />
      </linearGradient>
    </defs>
  );
}

/**
 * One strand of the weave.
 *
 * `casing` paints a background-colored stroke underneath the visible one, so a
 * strand drawn later reads as passing *over* strands drawn before it. Ordering
 * the strands and toggling `casing` is what produces the logo's over/under
 * interlace without any masking.
 */
export function Thread({
  d,
  active = false,
  casing = false,
  delay = 0,
  duration = 3.2,
  width = 1,
  dim = 1,
  defsId,
  casingColor = "var(--color-ink-950)",
}: {
  d: string;
  active?: boolean;
  casing?: boolean;
  delay?: number;
  duration?: number;
  width?: number;
  dim?: number;
  defsId: string;
  casingColor?: string;
}) {
  const { reduced } = useMotionSafe();

  return (
    <>
      {casing && (
        <path
          d={d}
          fill="none"
          stroke={casingColor}
          strokeWidth={width + 5}
          strokeLinecap="round"
        />
      )}
      <path
        d={d}
        fill="none"
        stroke="var(--color-line)"
        strokeWidth={width}
        strokeLinecap="round"
        opacity={dim}
      />
      {active && !reduced && (
        <path
          d={d}
          pathLength={100}
          fill="none"
          stroke={`url(#${defsId}-signal)`}
          strokeWidth={width + 0.6}
          strokeLinecap="round"
          strokeDasharray="10 90"
          style={{
            animation: `solvix-thread ${duration}s linear ${delay}s infinite`,
          }}
        />
      )}
    </>
  );
}

/** Small terminal node that sits at a thread endpoint. */
export function ThreadNode({
  cx,
  cy,
  r = 3,
  live = false,
}: {
  cx: number;
  cy: number;
  r?: number;
  live?: boolean;
}) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill="var(--color-ink-950)" />
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        strokeWidth={1}
        stroke={live ? "var(--color-brand-300)" : "var(--color-line)"}
      />
      {live && (
        <circle
          cx={cx}
          cy={cy}
          r={r - 1.6}
          fill="var(--color-brand-300)"
          className="animate-live-pulse"
        />
      )}
    </>
  );
}

/**
 * Smooth horizontal-flow connector between two points. `bow` nudges the
 * control points vertically so parallel strands separate and cross instead of
 * running as a flat bundle — that crossing is what the casing then weaves.
 */
export function braid(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  bow = 0.5,
) {
  const reach = Math.abs(x2 - x1) * 0.52;
  const lift = bow * 26;
  return `M ${x1} ${y1} C ${x1 + reach} ${y1 - lift}, ${x2 - reach} ${y2 + lift}, ${x2} ${y2}`;
}

export function useDefsId(prefix = "sig") {
  const id = useId().replace(/:/g, "");
  return `${prefix}${id}`;
}
