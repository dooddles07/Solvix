"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useMotionValue, useSpring } from "motion/react";
import { useMotionSafe } from "./useMotionSafe";

/**
 * Spring-driven numeric counter. Writes text imperatively so the spring never
 * triggers a React render per frame.
 */
export function Ticker({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const { reduced } = useMotionSafe();

  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 74, damping: 22, mass: 0.9 });

  const format = (v: number) =>
    `${prefix}${v.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`;

  useEffect(() => {
    if (inView) mv.set(value);
  }, [inView, value, mv]);

  useEffect(() => {
    if (reduced) {
      if (ref.current) ref.current.textContent = format(value);
      return;
    }
    return spring.on("change", (v) => {
      if (ref.current) ref.current.textContent = format(v);
    });
    // `format` is derived from the same props already listed here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spring, decimals, prefix, suffix, reduced, value]);

  // Rendered with the final value so the number is correct before JS runs.
  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}

/**
 * Counter that keeps climbing — used for the hero's "tickets resolved" readout
 * so the page feels attached to a running system.
 */
export function LiveTicker({
  base,
  perSecond,
  className,
}: {
  base: number;
  perSecond: number;
  className?: string;
}) {
  const [n, setN] = useState(base);
  const { reduced } = useMotionSafe();

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setN((v) => v + perSecond), 1000);
    return () => clearInterval(id);
  }, [perSecond, reduced]);

  return (
    <span className={className} suppressHydrationWarning>
      {n.toLocaleString("en-US")}
    </span>
  );
}
