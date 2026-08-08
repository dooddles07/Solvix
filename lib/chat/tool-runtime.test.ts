import { describe, expect, it } from "vitest";
import { TOOL_BY_ID } from "@/lib/seed/tools";
import { runTool } from "./tool-runtime";

describe("runTool", () => {
  it("returns an error for an unknown tool", () => {
    expect(runTool("not_a_tool", {})).toEqual({ error: "unknown tool: not_a_tool" });
  });

  it("uses a valid string arg", () => {
    const result = runTool("get_order", { order_id: "LA-99999" }) as { order_id: string };
    expect(result.order_id).toBe("LA-99999");
  });

  it("falls back to the sample value when the arg is missing", () => {
    const result = runTool("get_order", {}) as { order_id: string };
    expect(result.order_id).toBe("LA-48127");
  });

  it("falls back to the sample value when the arg is the wrong type", () => {
    const result = runTool("get_order", { order_id: 12345 }) as { order_id: string };
    expect(result.order_id).toBe("LA-48127");
  });

  it("validates numeric args and falls back on wrong type", () => {
    const good = runTool("generate_quote", { sku: "X-1", qty: 7 }) as { qty: number };
    expect(good.qty).toBe(7);

    const bad = runTool("generate_quote", { sku: "X-1", qty: "7" }) as { qty: number };
    expect(bad.qty).toBe(40);
  });

  it("returns the unmodified sample result for tools with no arg substitution", () => {
    const result = runTool("send_email", { to: "x@example.com" });
    expect(result).toEqual(TOOL_BY_ID.send_email.sampleResult);
  });
});
