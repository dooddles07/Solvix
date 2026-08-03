export type Channel = "web" | "email" | "whatsapp" | "messenger";

export type Msg =
  | { kind: "customer"; text: string; at: string }
  | { kind: "agent"; text: string; at: string; confidence: number; agent: string }
  | { kind: "human"; text: string; at: string; author: string }
  | {
      kind: "tool";
      tool: string;
      args: Record<string, string | number>;
      result: Record<string, unknown>;
      ms: number;
    }
  | { kind: "system"; text: string; at: string };

export type Conversation = {
  id: string;
  channel: Channel;
  customer: { name: string; handle: string; tier: "free" | "plus" | "pro"; ltv: number };
  subject: string;
  preview: string;
  minutesAgo: number;
  state: "ai" | "escalated" | "human" | "resolved";
  confidence: number;
  unread: boolean;
  messages: Msg[];
  context: {
    orders: { id: string; status: string; total: string }[];
    subscription: { plan: string; status: string; renews: string } | null;
    refunds: { id: string; status: string; amount: string }[];
  };
};

export const CHANNEL_LABEL: Record<Channel, string> = {
  web: "Web chat",
  email: "Email",
  whatsapp: "WhatsApp",
  messenger: "Messenger",
};

export const CONVERSATIONS: Conversation[] = [
  {
    id: "cv_8814",
    channel: "whatsapp",
    customer: { name: "M. Okafor", handle: "+44 7700 900112", tier: "plus", ltv: 842.5 },
    subject: "Where is order LA-48127?",
    preview: "hey — ordered the Arc over-ears last Thursday, still nothing?",
    minutesAgo: 2,
    state: "ai",
    confidence: 0.94,
    unread: true,
    messages: [
      {
        kind: "customer",
        text: "hey — ordered the Arc over-ears last Thursday, still nothing? order LA-48127",
        at: "09:38",
      },
      {
        kind: "tool",
        tool: "search_crm",
        args: { query: "+44 7700 900112" },
        result: { contact_id: "ct_9f21", name: "M. Okafor", tier: "plus" },
        ms: 148,
      },
      {
        kind: "tool",
        tool: "get_order",
        args: { order_id: "LA-48127" },
        result: {
          status: "in_transit",
          carrier: "DHL",
          tracking: "JD0142339911",
          eta: "2026-08-05",
        },
        ms: 212,
      },
      {
        kind: "agent",
        agent: "Order Lookup",
        confidence: 0.94,
        text: "It's moving — DHL picked it up Friday and it's currently in transit, due Wednesday 5 Aug. Tracking is JD0142339911. The delay was a one-day hold at the Coventry hub, nothing wrong with the order itself.",
        at: "09:38",
      },
      { kind: "customer", text: "ok great. can I change the delivery address?", at: "09:40" },
      {
        kind: "agent",
        agent: "Order Lookup",
        confidence: 0.71,
        text: "Once a parcel is in transit DHL only allows a redirect through their own portal — I can't change it from our side. Want me to send you the redirect link for JD0142339911?",
        at: "09:40",
      },
    ],
    context: {
      orders: [
        { id: "LA-48127", status: "In transit", total: "$249.00" },
        { id: "LA-44902", status: "Delivered", total: "$89.00" },
      ],
      subscription: { plan: "Care Plus", status: "Active", renews: "2026-11-14" },
      refunds: [],
    },
  },
  {
    id: "cv_8811",
    channel: "email",
    customer: { name: "Priya Raman", handle: "p.raman@northloop.io", tier: "pro", ltv: 4210.0 },
    subject: "Refund for INV-77310 — opened but unused",
    preview: "We opened the box to check the colour and would like to return…",
    minutesAgo: 14,
    state: "escalated",
    confidence: 0.52,
    unread: true,
    messages: [
      {
        kind: "customer",
        text: "We opened the box to check the colour and would like to return the unit. Invoice INV-77310. Is that still within the window given it's been opened?",
        at: "09:26",
      },
      {
        kind: "tool",
        tool: "search_docs",
        args: { query: "return window opened headphones", k: 4 },
        result: {
          top: "Returns-Policy-2026.pdf p.2",
          score: 0.891,
          conflict: "Warranty-Terms.docx p.1 states 14 days, policy states 30",
        },
        ms: 74,
      },
      {
        kind: "tool",
        tool: "check_invoice",
        args: { invoice_id: "INV-77310" },
        result: { total: 249.0, refundable: true, window_days_left: 11, method: "visa ****4417" },
        ms: 168,
      },
      {
        kind: "agent",
        agent: "Refund Processor",
        confidence: 0.52,
        text: "Two of our documents disagree on the return window for opened items — the 2026 returns policy says 30 days, the warranty terms say 14. I'm not confident enough to commit to an answer here.",
        at: "09:27",
      },
      {
        kind: "system",
        text: "Confidence 0.52 below threshold 0.60 — escalated to Tier 2 · Billing",
        at: "09:27",
      },
    ],
    context: {
      orders: [{ id: "LA-47993", status: "Delivered", total: "$249.00" }],
      subscription: { plan: "Care Plus", status: "Active", renews: "2027-01-08" },
      refunds: [{ id: "RF-1182", status: "Pending review", amount: "$249.00" }],
    },
  },
  {
    id: "cv_8807",
    channel: "web",
    customer: { name: "Dana Whitfield", handle: "session 4f21c9", tier: "free", ltv: 0 },
    subject: "Do you ship to Norway?",
    preview: "Do you ship to Norway and what does duty look like?",
    minutesAgo: 26,
    state: "resolved",
    confidence: 0.97,
    unread: false,
    messages: [
      { kind: "customer", text: "Do you ship to Norway and what does duty look like?", at: "09:14" },
      {
        kind: "tool",
        tool: "search_docs",
        args: { query: "shipping Norway duty DDP", k: 3 },
        result: { top: "Shipping-Matrix.md", score: 0.933 },
        ms: 61,
      },
      {
        kind: "agent",
        agent: "Customer Support",
        confidence: 0.97,
        text: "Yes — Norway ships DDP, so duty and VAT are collected at checkout and there's nothing to pay on delivery. Transit is 3-5 working days from our Rotterdam warehouse.",
        at: "09:14",
      },
      { kind: "customer", text: "perfect, thanks", at: "09:15" },
    ],
    context: { orders: [], subscription: null, refunds: [] },
  },
  {
    id: "cv_8802",
    channel: "messenger",
    customer: { name: "Tomás Alvarez", handle: "@tomas.alv", tier: "plus", ltv: 318.0 },
    subject: "Left earcup cutting out",
    preview: "left side keeps dropping out after ~20 min, both on the cable and BT",
    minutesAgo: 48,
    state: "human",
    confidence: 0.68,
    unread: false,
    messages: [
      {
        kind: "customer",
        text: "left side keeps dropping out after ~20 min, both on the cable and BT",
        at: "08:52",
      },
      {
        kind: "tool",
        tool: "search_docs",
        args: { query: "intermittent left channel dropout Arc", k: 4 },
        result: { top: "Hardware-Troubleshooting.pdf p.7", score: 0.774 },
        ms: 88,
      },
      {
        kind: "agent",
        agent: "Customer Support",
        confidence: 0.68,
        text: "If it happens on both the cable and Bluetooth, it isn't the connection — that points at the driver or the internal ribbon. That's a hardware fault under warranty rather than something you can fix at home.",
        at: "08:53",
      },
      {
        kind: "tool",
        tool: "create_ticket",
        args: { subject: "Arc — intermittent left channel", priority: "high", queue: "hardware" },
        result: { ticket_id: "TK-20641", sla_due: "2026-08-03T14:00:00Z" },
        ms: 190,
      },
      { kind: "system", text: "Human takeover by R. Lindqvist · Hardware", at: "08:56" },
      {
        kind: "human",
        author: "R. Lindqvist",
        text: "Tomás — Rasmus here from the hardware team. I've raised TK-20641 and I'm sending a prepaid label now. Replacement ships as soon as we scan yours in, you won't be without them long.",
        at: "08:57",
      },
    ],
    context: {
      orders: [{ id: "LA-41180", status: "Delivered", total: "$249.00" }],
      subscription: null,
      refunds: [],
    },
  },
  {
    id: "cv_8799",
    channel: "email",
    customer: { name: "Helena Voss", handle: "h.voss@brightmark.de", tier: "pro", ltv: 11240.0 },
    subject: "Volume pricing — 40 units",
    preview: "We'd need 40 units for a team rollout in September…",
    minutesAgo: 71,
    state: "ai",
    confidence: 0.88,
    unread: false,
    messages: [
      {
        kind: "customer",
        text: "We'd need 40 units for a team rollout in September. What does volume pricing look like, and can we get invoiced rather than card?",
        at: "08:29",
      },
      {
        kind: "tool",
        tool: "search_crm",
        args: { query: "h.voss@brightmark.de" },
        result: { contact_id: "ct_2210", tier: "pro", ltv: 11240, account: "Brightmark GmbH" },
        ms: 152,
      },
      {
        kind: "tool",
        tool: "generate_quote",
        args: { sku: "LMN-ARC-BLK", qty: 40 },
        result: { quote_id: "QT-3319", unit_price: 189.0, discount_pct: 24, expires: "2026-08-16" },
        ms: 205,
      },
      {
        kind: "agent",
        agent: "Lead Qualification",
        confidence: 0.88,
        text: "40 units puts you in the second volume tier — $189/unit, 24% off list, quote QT-3319 valid to 16 Aug. Net-30 invoicing is available on your account. I've held 20 minutes with Sofia on your rep calendar Thursday if you want to walk through the rollout.",
        at: "08:30",
      },
    ],
    context: {
      orders: [{ id: "LA-39902", status: "Delivered", total: "$2,340.00" }],
      subscription: { plan: "Fleet", status: "Active", renews: "2026-09-30" },
      refunds: [],
    },
  },
  {
    id: "cv_8790",
    channel: "web",
    customer: { name: "Ade Balogun", handle: "session 91b0ae", tier: "plus", ltv: 249.0 },
    subject: "Cancel my Care Plus subscription",
    preview: "I want to cancel Care Plus before it renews",
    minutesAgo: 96,
    state: "resolved",
    confidence: 0.91,
    unread: false,
    messages: [
      { kind: "customer", text: "I want to cancel Care Plus before it renews", at: "08:04" },
      {
        kind: "tool",
        tool: "search_crm",
        args: { query: "session 91b0ae" },
        result: { contact_id: "ct_5581", subscription: "Care Plus", renews: "2026-08-19" },
        ms: 139,
      },
      {
        kind: "agent",
        agent: "Customer Support",
        confidence: 0.91,
        text: "Care Plus renews 19 Aug, so cancelling now means you keep cover until then and aren't charged again. Worth knowing: the accidental-damage claim you'd get for the Arc is $40 versus $190 out of warranty. Want me to cancel, or pause it for three months instead?",
        at: "08:05",
      },
      { kind: "customer", text: "pause it, that's fair", at: "08:06" },
      {
        kind: "agent",
        agent: "Customer Support",
        confidence: 0.95,
        text: "Paused until 19 Nov. Nothing will be charged in the meantime and I've emailed you the confirmation.",
        at: "08:06",
      },
    ],
    context: {
      orders: [{ id: "LA-40021", status: "Delivered", total: "$249.00" }],
      subscription: { plan: "Care Plus", status: "Paused", renews: "2026-11-19" },
      refunds: [],
    },
  },
];
