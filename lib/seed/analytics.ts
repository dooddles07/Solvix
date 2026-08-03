export type Stat = {
  id: string;
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  delta: number;
  note: string;
};

export const STATS: Stat[] = [
  {
    id: "volume",
    label: "Conversations · 7d",
    value: 18492,
    delta: 0.112,
    note: "across four channels",
  },
  {
    id: "deflection",
    label: "Resolved without a human",
    value: 82.4,
    decimals: 1,
    suffix: "%",
    delta: 0.037,
    note: "target 80%",
  },
  {
    id: "frt",
    label: "First response",
    value: 1.9,
    decimals: 1,
    suffix: "s",
    delta: -0.41,
    note: "was 6m 12s pre-Solvix",
  },
  {
    id: "csat",
    label: "CSAT on AI-only threads",
    value: 4.6,
    decimals: 1,
    suffix: "/5",
    delta: 0.02,
    note: "human-handled: 4.7",
  },
];

/** 14 days of channel volume — order matches CHANNEL_LABEL keys. */
export const VOLUME_14D: { day: string; web: number; email: number; whatsapp: number; messenger: number }[] = [
  { day: "20", web: 612, email: 388, whatsapp: 401, messenger: 172 },
  { day: "21", web: 588, email: 402, whatsapp: 388, messenger: 165 },
  { day: "22", web: 401, email: 291, whatsapp: 244, messenger: 118 },
  { day: "23", web: 372, email: 264, whatsapp: 233, messenger: 104 },
  { day: "24", web: 690, email: 441, whatsapp: 470, messenger: 188 },
  { day: "25", web: 724, email: 462, whatsapp: 498, messenger: 201 },
  { day: "26", web: 701, email: 448, whatsapp: 511, messenger: 194 },
  { day: "27", web: 688, email: 430, whatsapp: 488, messenger: 186 },
  { day: "28", web: 742, email: 470, whatsapp: 522, messenger: 210 },
  { day: "29", web: 468, email: 318, whatsapp: 290, messenger: 131 },
  { day: "30", web: 430, email: 302, whatsapp: 271, messenger: 122 },
  { day: "31", web: 812, email: 512, whatsapp: 570, messenger: 228 },
  { day: "01", web: 848, email: 528, whatsapp: 601, messenger: 241 },
  { day: "02", web: 869, email: 541, whatsapp: 618, messenger: 250 },
];

/** Deflection rate over the same window. */
export const DEFLECTION_14D = [
  71.2, 72.0, 70.4, 71.8, 74.1, 75.0, 76.3, 76.9, 78.2, 77.4, 78.8, 80.1, 81.6, 82.4,
];

/**
 * Confidence distribution across 10 buckets (0.0-1.0).
 * Everything left of the 0.60 threshold is what gets escalated.
 */
export const CONFIDENCE_BUCKETS = [
  { from: 0.0, count: 41 },
  { from: 0.1, count: 68 },
  { from: 0.2, count: 112 },
  { from: 0.3, count: 190 },
  { from: 0.4, count: 302 },
  { from: 0.5, count: 511 },
  { from: 0.6, count: 1244 },
  { from: 0.7, count: 2680 },
  { from: 0.8, count: 5321 },
  { from: 0.9, count: 8023 },
];

export const ESCALATION_THRESHOLD = 0.6;

export const LATENCY = {
  p50: [1.24, 1.19, 1.31, 1.22, 1.18, 1.14, 1.2, 1.16, 1.11, 1.09, 1.13, 1.07, 1.05, 1.02],
  p95: [3.9, 3.7, 4.4, 3.8, 3.6, 3.5, 3.9, 3.4, 3.3, 3.2, 3.5, 3.1, 3.0, 2.9],
};

export const TOP_INTENTS = [
  { intent: "Order status", share: 0.284, deflected: 0.971 },
  { intent: "Returns & refunds", share: 0.191, deflected: 0.683 },
  { intent: "Subscription changes", share: 0.144, deflected: 0.902 },
  { intent: "Product fit / specs", share: 0.121, deflected: 0.944 },
  { intent: "Shipping & duty", share: 0.098, deflected: 0.988 },
  { intent: "Hardware faults", share: 0.081, deflected: 0.412 },
  { intent: "Billing disputes", share: 0.052, deflected: 0.331 },
  { intent: "Other", share: 0.029, deflected: 0.77 },
];
