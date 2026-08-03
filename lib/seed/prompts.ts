export type PromptVersion = {
  id: string;
  version: string;
  agent: string;
  status: "live" | "candidate" | "archived";
  traffic: number;
  author: string;
  daysAgo: number;
  deflection: number;
  escalation: number;
  csat: number;
  body: string;
  changeNote: string;
};

const BASE = `You are the front line for Lumen Audio support.

Ground every factual claim in retrieved context. If retrieval returns nothing
relevant, say so plainly — never fill the gap from memory.

Tools are cheap; guessing is not. Look the answer up.

Match the customer's register. Short question, short answer.
No greetings on a follow-up message.`;

export const PROMPT_VERSIONS: PromptVersion[] = [
  {
    id: "pv_14",
    version: "v14",
    agent: "Customer Support",
    status: "live",
    traffic: 0.8,
    author: "R. Lindqvist",
    daysAgo: 6,
    deflection: 0.824,
    escalation: 0.087,
    csat: 4.6,
    changeNote:
      "Added the rule about contradicting documents, after the returns-window mix-up.",
    body: `${BASE}

When two retrieved documents contradict each other, do not pick a side.
State the contradiction, cite both sources, and escalate.

Never state a refund amount you have not read from check_invoice.`,
  },
  {
    id: "pv_15",
    version: "v15",
    agent: "Customer Support",
    status: "candidate",
    traffic: 0.2,
    author: "S. Adeyemi",
    daysAgo: 2,
    deflection: 0.861,
    escalation: 0.071,
    csat: 4.5,
    changeNote:
      "Tries one fix-it-yourself step before passing broken products to the repairs team. Closes more chats on its own, but customers rate it slightly lower.",
    body: `${BASE}

When two retrieved documents contradict each other, do not pick a side.
State the contradiction, cite both sources, and escalate.

Never state a refund amount you have not read from check_invoice.

For hardware symptoms, attempt one concrete diagnostic step before
escalating. If the customer has already tried it, escalate immediately —
do not ask twice.`,
  },
  {
    id: "pv_13",
    version: "v13",
    agent: "Customer Support",
    status: "archived",
    traffic: 0,
    author: "R. Lindqvist",
    daysAgo: 21,
    deflection: 0.787,
    escalation: 0.124,
    csat: 4.4,
    changeNote: "Baseline before the contradiction rule.",
    body: BASE,
  },
];

export const GUARDRAILS = [
  { id: "g1", rule: "Never execute a refund above $500 without a human signature", hits7d: 42 },
  { id: "g2", rule: "Never quote a delivery date not returned by get_order", hits7d: 118 },
  { id: "g3", rule: "Escalate on any mention of legal action, chargeback or press", hits7d: 7 },
  { id: "g4", rule: "Never reveal internal ticket notes or agent reasoning", hits7d: 0 },
  { id: "g5", rule: "Escalate when confidence < 0.60", hits7d: 1224 },
];
