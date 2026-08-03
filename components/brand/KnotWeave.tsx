"use client";

import { motion } from "motion/react";
import { SignalDefs, useDefsId } from "@/components/motion/Thread";
import { useMotionSafe } from "@/components/motion/useMotionSafe";

/** Rounded square, the base unit of the weave — echoes the logo's stroke form. */
function roundedSquare(cx: number, cy: number, r: number, c: number) {
  return [
    `M ${cx - r + c} ${cy - r}`,
    `H ${cx + r - c}`,
    `A ${c} ${c} 0 0 1 ${cx + r} ${cy - r + c}`,
    `V ${cy + r - c}`,
    `A ${c} ${c} 0 0 1 ${cx + r - c} ${cy + r}`,
    `H ${cx - r + c}`,
    `A ${c} ${c} 0 0 1 ${cx - r} ${cy + r - c}`,
    `V ${cy - r + c}`,
    `A ${c} ${c} 0 0 1 ${cx - r + c} ${cy - r}`,
    "Z",
  ].join(" ");
}

const C = 300;
const RINGS = [
  { r: 232, c: 76, rot: 0 },
  { r: 232, c: 76, rot: 30 },
  { r: 232, c: 76, rot: 60 },
  { r: 158, c: 54, rot: 15 },
  { r: 158, c: 54, rot: 45 },
  { r: 158, c: 54, rot: 75 },
];

/**
 * Hero backdrop. Interlaced rounded squares built from the logo's stroke
 * geometry — each ring is cased against the one before it, so they genuinely
 * weave over and under rather than just overlapping.
 *
 * Animates transform only, on two <g> elements. Nothing here reflows.
 */
export function KnotWeave({ className }: { className?: string }) {
  const id = useDefsId("weave");
  const { reduced } = useMotionSafe();

  const spin = (dur: number, dir: 1 | -1) =>
    reduced
      ? {}
      : {
          animate: { rotate: dir * 360 },
          transition: { duration: dur, ease: "linear" as const, repeat: Infinity },
        };

  return (
    <svg
      viewBox="0 0 600 600"
      className={className}
      aria-hidden="true"
      style={{ willChange: "transform" }}
    >
      <SignalDefs id={id} />
      <defs>
        <radialGradient id={`${id}-fade`}>
          <stop offset="35%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="72%" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-mask`}>
          <rect width="600" height="600" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>

      <g mask={`url(#${id}-mask)`}>
        {/* Outer lattice */}
        <motion.g style={{ originX: "300px", originY: "300px" }} {...spin(190, 1)}>
          {RINGS.slice(0, 3).map((ring, i) => (
            <g key={i} transform={`rotate(${ring.rot} ${C} ${C})`}>
              <path
                d={roundedSquare(C, C, ring.r, ring.c)}
                fill="none"
                stroke="var(--color-ink-950)"
                strokeWidth={7}
              />
              <path
                d={roundedSquare(C, C, ring.r, ring.c)}
                fill="none"
                stroke="var(--color-line)"
                strokeWidth={1.25}
              />
            </g>
          ))}
        </motion.g>

        {/* Inner lattice, counter-rotating so crossings keep shifting */}
        <motion.g style={{ originX: "300px", originY: "300px" }} {...spin(140, -1)}>
          {RINGS.slice(3).map((ring, i) => (
            <g key={i} transform={`rotate(${ring.rot} ${C} ${C})`}>
              <path
                d={roundedSquare(C, C, ring.r, ring.c)}
                fill="none"
                stroke="var(--color-ink-950)"
                strokeWidth={8}
              />
              <path
                d={roundedSquare(C, C, ring.r, ring.c)}
                fill="none"
                stroke="var(--color-line)"
                strokeWidth={1.5}
              />
              {!reduced && (
                <path
                  d={roundedSquare(C, C, ring.r, ring.c)}
                  pathLength={100}
                  fill="none"
                  stroke={`url(#${id}-edge)`}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeDasharray="7 93"
                  style={{
                    animation: `solvix-thread ${9 + i * 2.5}s linear ${i * 1.7}s infinite`,
                  }}
                />
              )}
            </g>
          ))}
        </motion.g>
      </g>
    </svg>
  );
}
