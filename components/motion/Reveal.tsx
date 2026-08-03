"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useMotionSafe } from "./useMotionSafe";

/** Staggered in-view reveal. Transform + opacity only. */
export function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "span" | "li" | "section";
}) {
  const { t, d } = useMotionSafe();
  const M = motion[as];

  return (
    <M
      className={className}
      initial={{ opacity: 0, y: d(y) }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px -8% 0px" }}
      transition={t({
        duration: 0.62,
        delay,
        ease: [0.16, 1, 0.3, 1],
      })}
    >
      {children}
    </M>
  );
}

/** Per-line mask reveal for display headlines. */
export function RevealLines({
  lines,
  className,
  lineClassName,
  delay = 0,
}: {
  lines: ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
}) {
  const { t, d } = useMotionSafe();

  return (
    <span className={className}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className={`block ${lineClassName ?? ""}`}
            initial={{ y: d(70), opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={t({
              duration: 0.85,
              delay: delay + i * 0.09,
              ease: [0.16, 1, 0.3, 1],
            })}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </span>
  );
}
