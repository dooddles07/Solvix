import { TOOL_BY_ID } from "@/lib/seed/tools";

export type ScriptStep =
  | { t: "status"; text: string }
  | { t: "tool"; tool: string; args: Record<string, unknown>; result: unknown }
  | { t: "say"; text: string }
  | { t: "confidence"; value: number }
  | { t: "escalate"; reason: string; queue: string };

export type Script = {
  id: string;
  agent: string;
  match: RegExp;
  suggestion: string;
  steps: ScriptStep[];
};

/**
 * Authored transcripts. Matched by keyword against the customer's message —
 * intentionally simple, because the point is a reliable demo, not a classifier.
 */
export const SCRIPTS: Script[] = [
  {
    id: "order",
    agent: "Order Lookup",
    match: /order|track|deliver|shipp|parcel|where is|arriv/i,
    suggestion: "Where is my order LA-48127?",
    steps: [
      { t: "status", text: "Checking who's asking" },
      {
        t: "tool",
        tool: "search_crm",
        args: { query: "+44 7700 900112" },
        result: { contact_id: "ct_9f21", name: "M. Okafor", tier: "plus", ltv: 842.5 },
      },
      { t: "status", text: "Looking up the order" },
      {
        t: "tool",
        tool: "get_order",
        args: { order_id: "LA-48127" },
        result: {
          status: "in_transit",
          carrier: "DHL",
          tracking: "JD0142339911",
          eta: "2026-08-05",
          held_at: "Coventry hub, 1 day",
        },
      },
      { t: "confidence", value: 0.94 },
      {
        t: "say",
        text: "It's moving. DHL collected it on Friday and it's in transit now, due Wednesday 5 August. Tracking number is JD0142339911.\n\nThe hold-up was a single day at the Coventry hub — nothing wrong with the order itself. You'll get a text from DHL on the morning of delivery with a one-hour window.",
      },
    ],
  },
  {
    id: "refund",
    agent: "Refund Processor",
    match: /refund|return|money back|cancel my order|send it back/i,
    suggestion: "Can I return the headphones? I already opened the box.",
    steps: [
      { t: "status", text: "Reading your returns policy" },
      {
        t: "tool",
        tool: "search_docs",
        args: { query: "return window opened item", k: 4 },
        result: {
          chunks: [
            { doc: "Returns-Policy-2026.pdf", page: 2, score: 0.891, says: "30 days, opened OK" },
            { doc: "Warranty-Terms.docx", page: 1, score: 0.844, says: "14 days if seal broken" },
          ],
          conflict: true,
        },
      },
      { t: "status", text: "Opening the invoice" },
      {
        t: "tool",
        tool: "check_invoice",
        args: { invoice_id: "INV-77310" },
        result: { total: 249.0, method: "visa ****4417", refundable: true, window_days_left: 11 },
      },
      { t: "confidence", value: 0.52 },
      {
        t: "say",
        text: "I have to stop short of an answer here, and I'd rather say that than guess.\n\nTwo of our own documents disagree: the 2026 returns policy says opened items are returnable for 30 days, the warranty terms say 14. Your invoice INV-77310 is 19 days old, which lands between them.\n\nI'm handing this to a human on the billing queue with both sources attached.",
      },
      {
        t: "escalate",
        reason: "Your documents disagree · only 52% sure, your cut-off is 60%",
        queue: "Billing team",
      },
    ],
  },
  {
    id: "subscription",
    agent: "Customer Support",
    match: /subscription|renew|plan|billing|care plus|pause|monthly/i,
    suggestion: "I want to cancel Care Plus before it renews.",
    steps: [
      { t: "status", text: "Checking who's asking" },
      {
        t: "tool",
        tool: "search_crm",
        args: { query: "session 91b0ae" },
        result: {
          contact_id: "ct_5581",
          subscription: "Care Plus",
          status: "active",
          renews: "2026-08-19",
          mrr: 8.0,
        },
      },
      { t: "confidence", value: 0.91 },
      {
        t: "say",
        text: "Care Plus renews on 19 August, so cancelling today keeps you covered until then and you won't be charged again.\n\nOne thing worth knowing first: with Care Plus an accidental-damage claim on the Arc costs $40. Out of warranty it's $190.\n\nI can cancel it, or pause it for three months if you'd rather keep the option open. Which would you prefer?",
      },
    ],
  },
  {
    id: "hardware",
    agent: "Customer Support",
    match: /broken|not working|fault|cutting out|crack|dead|won't turn|wont turn|repair/i,
    suggestion: "The left earcup keeps cutting out after 20 minutes.",
    steps: [
      { t: "status", text: "Reading your repair guides" },
      {
        t: "tool",
        tool: "search_docs",
        args: { query: "intermittent left channel dropout", k: 4 },
        result: {
          chunks: [{ doc: "Hardware-Troubleshooting.pdf", page: 7, score: 0.774 }],
          note: "Symptom on both wired and wireless indicates driver or ribbon",
        },
      },
      { t: "confidence", value: 0.68 },
      {
        t: "say",
        text: "If it drops on the cable as well as Bluetooth, it isn't the wireless link — that points at the driver or the internal ribbon, which is a hardware fault rather than something to fix at home.\n\nThat's covered under warranty. I'm raising a ticket and routing you to the hardware team so a person owns the replacement.",
      },
      {
        t: "tool",
        tool: "create_ticket",
        args: { subject: "Arc — intermittent left channel", priority: "high", queue: "hardware" },
        result: { ticket_id: "TK-20641", sla_due: "2026-08-03T14:00:00Z" },
      },
      { t: "escalate", reason: "It is broken · a person needs to arrange the replacement", queue: "Repairs team" },
    ],
  },
  {
    id: "quote",
    agent: "Lead Qualification",
    match: /bulk|volume|quote|40 units|team|company|invoice us|wholesale|enterprise/i,
    suggestion: "We need 40 units for a team rollout — what's the volume price?",
    steps: [
      { t: "status", text: "Finding their account" },
      {
        t: "tool",
        tool: "search_crm",
        args: { query: "h.voss@brightmark.de" },
        result: { contact_id: "ct_2210", account: "Brightmark GmbH", tier: "pro", ltv: 11240 },
      },
      { t: "status", text: "Working out the price" },
      {
        t: "tool",
        tool: "generate_quote",
        args: { sku: "LMN-ARC-BLK", qty: 40 },
        result: { quote_id: "QT-3319", unit_price: 189.0, discount_pct: 24, expires: "2026-08-16" },
      },
      { t: "confidence", value: 0.88 },
      {
        t: "say",
        text: "40 units puts you in the second volume tier: $189 per unit, 24% off list. That's quote QT-3319, valid until 16 August.\n\nNet-30 invoicing is already enabled on the Brightmark account, so no card needed.\n\nI've provisionally held 20 minutes with Sofia on Thursday to walk through the rollout — say the word and I'll confirm it.",
      },
    ],
  },
];

export const FALLBACK: Script = {
  id: "fallback",
  agent: "Customer Support",
  match: /.*/,
  suggestion: "Do you ship to Norway?",
  steps: [
    { t: "status", text: "Searching your help documents" },
    {
      t: "tool",
      tool: "search_docs",
      args: { query: "shipping destinations duty", k: 3 },
      result: { chunks: [{ doc: "Shipping-Matrix.md", score: 0.933 }] },
    },
    { t: "confidence", value: 0.97 },
    {
      t: "say",
      text: "Yes — Norway ships DDP, which means duty and VAT are collected at checkout and there's nothing to pay when it arrives. Transit is 3-5 working days from our Rotterdam warehouse.\n\nAnything else on shipping I can check?",
    },
  ],
};

export function pickScript(message: string): Script {
  return SCRIPTS.find((s) => s.match.test(message)) ?? FALLBACK;
}

export function toolLatency(tool: string) {
  return TOOL_BY_ID[tool]?.p50 ?? 150;
}

export const SUGGESTIONS = SCRIPTS.map((s) => s.suggestion);
