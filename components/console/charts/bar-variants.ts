import type { Variants } from "motion/react";

/**
 * `whileInView` is placed on the chart container, never on the bars.
 * A bar at scaleY(0) has a zero-height box, which IntersectionObserver does not
 * report as visible — putting the trigger on the bar itself deadlocks and the
 * chart silently renders blank.
 */
export const BARS: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.03 } },
};

export const BAR: Variants = {
  hidden: { scaleY: 0, opacity: 0 },
  shown: { scaleY: 1, opacity: 1, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
};
