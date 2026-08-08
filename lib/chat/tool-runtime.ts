import { TOOLS, TOOL_BY_ID } from "@/lib/seed/tools";

function str(v: unknown): v is string {
  return typeof v === "string";
}

function num(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

/**
 * Demo tool backends. Solvix has no real commerce system attached, so every
 * tool resolves against the seeded fixtures. The call, the arguments and the
 * latency are real; the data behind them is fixture data.
 *
 * `args` comes from `JSON.parse(call.function.arguments)` on the live path —
 * model-controlled and unvalidated — so each substituted field is type-checked
 * before use rather than trusted via `??`, which only rejects null/undefined.
 */
export function runTool(name: string, args: Record<string, unknown>) {
  const spec = TOOL_BY_ID[name];
  if (!spec) return { error: `unknown tool: ${name}` };

  switch (name) {
    case "get_order":
      return { ...spec.sampleResult, order_id: str(args.order_id) ? args.order_id : "LA-48127" };
    case "search_crm":
      return { ...spec.sampleResult, query: str(args.query) ? args.query : "" };
    case "check_invoice":
      return {
        ...spec.sampleResult,
        invoice_id: str(args.invoice_id) ? args.invoice_id : "INV-77310",
      };
    case "generate_quote":
      return {
        ...spec.sampleResult,
        sku: str(args.sku) ? args.sku : "LMN-ARC-BLK",
        qty: num(args.qty) ? args.qty : 40,
      };
    case "create_ticket":
      return {
        ...spec.sampleResult,
        subject: str(args.subject) ? args.subject : "Support request",
      };
    case "search_docs":
      return { ...spec.sampleResult, query: str(args.query) ? args.query : "" };
    default:
      return spec.sampleResult;
  }
}

/** TOOLS mapped into the OpenAI/Groq function-calling schema. */
export const OPENAI_TOOLS = TOOLS.map((t) => ({
  type: "function" as const,
  function: {
    name: t.id,
    description: t.summary,
    parameters: {
      type: "object",
      properties: Object.fromEntries(
        Object.entries(t.args).map(([k, v]) => [
          k,
          {
            type: v.startsWith("number") ? "number" : "string",
            description: `${k} (${v})`,
          },
        ]),
      ),
      required: Object.entries(t.args)
        .filter(([, v]) => !v.endsWith("?"))
        .map(([k]) => k),
    },
  },
}));

export const SYSTEM_PROMPT = `You are Solvix, the AI support layer for Lumen Audio (premium headphones, plus a "Care Plus" subscription).

Rules:
- Ground factual claims in tool results. Never invent order IDs, prices, dates or tracking numbers — look them up.
- If two sources disagree, say so and do not pick a side.
- Match the customer's register. Short question, short answer. No greeting on a follow-up.
- Never promise a refund amount you have not read from check_invoice.

End every reply with a confidence marker on its own final line, formatted exactly:
[[confidence:0.00]]
where the number is your genuine confidence (0.00-1.00) that the answer is correct and complete. Below 0.60 means a human should take over — be honest, a low score is useful.`;
