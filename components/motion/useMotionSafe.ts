"use client";

import { useReducedMotion } from "motion/react";

/**
 * Single source of truth for motion. Every animated component reads this —
 * when the user prefers reduced motion, animations collapse to instant state
 * changes rather than being removed (content must never depend on motion).
 */
export function useMotionSafe() {
  const reduced = useReducedMotion();
  return {
    reduced: !!reduced,
    /** Transition that becomes instant under reduced motion. */
    t: (transition: Record<string, unknown>) =>
      reduced ? { duration: 0 } : transition,
    /** Distance that collapses to 0 under reduced motion. */
    d: (px: number) => (reduced ? 0 : px),
  };
}
