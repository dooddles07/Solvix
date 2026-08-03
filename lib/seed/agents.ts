export type AgentSpec = {
  id: string;
  index: string;
  name: string;
  role: string;
  description: string;
  tools: string[];
  model: string;
  autonomy: "answer" | "act" | "propose";
  handoffTo: string[];
  runs24h: number;
  successRate: number;
  avgLatencyMs: number;
  escalationRate: number;
};

export const AGENTS: AgentSpec[] = [
  {
    id: "support",
    index: "01",
    name: "Customer Support",
    role: "First to reply",
    description:
      "Picks up every message, wherever it came from. Looks the answer up in your help documents, and passes on anything it can't finish itself.",
    tools: ["search_docs", "search_crm", "get_order", "send_email"],
    model: "llama-3.3-70b",
    autonomy: "answer",
    handoffTo: ["refunds", "orders", "human"],
    runs24h: 4820,
    successRate: 0.913,
    avgLatencyMs: 1240,
    escalationRate: 0.087,
  },
  {
    id: "refunds",
    index: "02",
    name: "Refund Processor",
    role: "Money matters",
    description:
      "Checks the invoice and whether the return window is still open, then works out what's owed. It never moves money on its own — someone signs it off.",
    tools: ["check_invoice", "get_order", "create_ticket", "send_email"],
    model: "llama-3.3-70b",
    autonomy: "propose",
    handoffTo: ["human"],
    runs24h: 611,
    successRate: 0.964,
    avgLatencyMs: 1810,
    escalationRate: 0.212,
  },
  {
    id: "orders",
    index: "03",
    name: "Order Lookup",
    role: "Where's my stuff",
    description:
      "Handles 'where is it', 'when does it renew' and 'has it shipped'. The busiest one by far — most questions are answered here and go no further.",
    tools: ["get_order", "check_invoice", "search_crm"],
    model: "llama-3.1-8b",
    autonomy: "answer",
    handoffTo: ["support"],
    runs24h: 3105,
    successRate: 0.978,
    avgLatencyMs: 640,
    escalationRate: 0.019,
  },
  {
    id: "leads",
    index: "04",
    name: "Lead Qualification",
    role: "Spots a sale",
    description:
      "Notices when a support question is really someone wanting to buy. Checks they're a fit, prices it up, and gets a call in the diary.",
    tools: ["search_crm", "generate_quote", "schedule_meeting", "send_email"],
    model: "llama-3.3-70b",
    autonomy: "act",
    handoffTo: ["human"],
    runs24h: 288,
    successRate: 0.871,
    avgLatencyMs: 2210,
    escalationRate: 0.144,
  },
  {
    id: "curator",
    index: "05",
    name: "Knowledge Curator",
    role: "Tidies up overnight",
    description:
      "Runs each night looking for questions your documents answered badly. Drafts the missing page, and tells you when two of your documents contradict each other.",
    tools: ["search_docs", "create_ticket"],
    model: "llama-3.3-70b",
    autonomy: "propose",
    handoffTo: ["human"],
    runs24h: 42,
    successRate: 0.809,
    avgLatencyMs: 8400,
    escalationRate: 0.0,
  },
];

export const AUTONOMY_COPY: Record<AgentSpec["autonomy"], string> = {
  answer: "Replies on its own",
  act: "Can take action",
  propose: "Needs your approval",
};
