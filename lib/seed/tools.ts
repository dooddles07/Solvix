export type ToolSpec = {
  id: string;
  name: string;
  group: "commerce" | "crm" | "desk" | "knowledge" | "calendar";
  summary: string;
  args: Record<string, string>;
  returns: Record<string, string>;
  sampleArgs: Record<string, string | number>;
  sampleResult: Record<string, unknown>;
  p50: number;
};

/** The eight tools the agents are allowed to call. */
export const TOOLS: ToolSpec[] = [
  {
    id: "get_order",
    name: "Get Order",
    group: "commerce",
    summary: "Pulls up an order — what was bought, where it is, and the tracking number.",
    args: { order_id: "string", email: "string?" },
    returns: { status: "enum", tracking: "string", items: "LineItem[]" },
    sampleArgs: { order_id: "LA-48127" },
    sampleResult: {
      status: "in_transit",
      carrier: "DHL",
      tracking: "JD0142339911",
      eta: "2026-08-05",
      items: [{ sku: "LMN-ARC-BLK", name: "Arc Over-Ear", qty: 1 }],
    },
    p50: 212,
  },
  {
    id: "search_crm",
    name: "Search CRM",
    group: "crm",
    summary: "Works out who's messaging, whether they wrote in by email, phone or social.",
    args: { query: "string", channel: "enum?" },
    returns: { contact_id: "string", ltv: "number", tier: "enum" },
    sampleArgs: { query: "m.okafor@fastmail.com" },
    sampleResult: {
      contact_id: "ct_9f21",
      name: "M. Okafor",
      tier: "plus",
      ltv: 842.5,
      first_seen: "2024-03-11",
    },
    p50: 148,
  },
  {
    id: "create_ticket",
    name: "Create Ticket",
    group: "desk",
    summary: "Logs the problem properly and puts it in front of the right team.",
    args: { subject: "string", priority: "enum", queue: "string" },
    returns: { ticket_id: "string", sla_due: "datetime" },
    sampleArgs: { subject: "Left earcup intermittent", priority: "high", queue: "hardware" },
    sampleResult: { ticket_id: "TK-20641", sla_due: "2026-08-03T14:00:00Z" },
    p50: 190,
  },
  {
    id: "send_email",
    name: "Send Email",
    group: "desk",
    summary: "Sends the reply, or a ready-made one like a returns label, from your support address.",
    args: { to: "string", template: "string?", body: "string" },
    returns: { message_id: "string", queued_at: "datetime" },
    sampleArgs: { to: "m.okafor@fastmail.com", template: "rma_label" },
    sampleResult: { message_id: "msg_4b8c1e", queued_at: "2026-08-02T09:41:12Z" },
    p50: 96,
  },
  {
    id: "search_docs",
    name: "Search Docs",
    group: "knowledge",
    summary: "Searches your help documents for the passages that actually answer the question.",
    args: { query: "string", k: "number", filter: "object?" },
    returns: { chunks: "Chunk[]", scores: "number[]" },
    sampleArgs: { query: "return window for opened headphones", k: 4 },
    sampleResult: {
      chunks: [
        { doc: "Returns-Policy-2026.pdf", page: 2, score: 0.891 },
        { doc: "Returns-Policy-2026.pdf", page: 3, score: 0.844 },
        { doc: "Warranty-Terms.docx", page: 1, score: 0.702 },
        { doc: "support-faq.md", page: 1, score: 0.667 },
      ],
    },
    p50: 74,
  },
  {
    id: "check_invoice",
    name: "Check Invoice",
    group: "commerce",
    summary: "Checks what they paid, how they paid, and whether a refund is still allowed.",
    args: { invoice_id: "string" },
    returns: { total: "number", refundable: "boolean", method: "string" },
    sampleArgs: { invoice_id: "INV-77310" },
    sampleResult: {
      total: 249.0,
      currency: "USD",
      method: "visa ****4417",
      refundable: true,
      window_days_left: 11,
    },
    p50: 168,
  },
  {
    id: "schedule_meeting",
    name: "Schedule Meeting",
    group: "calendar",
    summary: "Finds a free slot in your sales rep's diary and books the call.",
    args: { contact_id: "string", duration_min: "number" },
    returns: { slot: "datetime", join_url: "string" },
    sampleArgs: { contact_id: "ct_9f21", duration_min: 20 },
    sampleResult: { slot: "2026-08-06T15:30:00Z", join_url: "https://meet.lumen.audio/r/8fj2" },
    p50: 244,
  },
  {
    id: "generate_quote",
    name: "Generate Quote",
    group: "commerce",
    summary: "Prices up a bulk order with the right discount and an expiry date.",
    args: { sku: "string", qty: "number", tier: "enum?" },
    returns: { quote_id: "string", unit_price: "number", expires: "date" },
    sampleArgs: { sku: "LMN-ARC-BLK", qty: 40 },
    sampleResult: {
      quote_id: "QT-3319",
      unit_price: 189.0,
      discount_pct: 24,
      expires: "2026-08-16",
    },
    p50: 205,
  },
];

export const TOOL_BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
