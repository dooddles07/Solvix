/**
 * The single event contract both the scripted and the live provider emit.
 * The UI only ever sees these — it cannot tell which backend produced them.
 * Transport is NDJSON: one JSON object per line.
 */
export type ChatEvent =
  | { type: "status"; text: string }
  | { type: "tool_call"; id: string; tool: string; args: Record<string, unknown> }
  | { type: "tool_result"; id: string; tool: string; result: unknown; ms: number }
  | { type: "token"; text: string }
  | { type: "confidence"; value: number }
  | { type: "escalate"; reason: string; queue: string }
  | { type: "done"; agent: string; totalMs: number; source: "live" | "scripted" }
  | { type: "error"; message: string };

export const ESCALATION_THRESHOLD = 0.6;

export function encodeEvent(e: ChatEvent) {
  return new TextEncoder().encode(`${JSON.stringify(e)}\n`);
}

/** Reads an NDJSON body and yields events as they arrive. */
export async function* readEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<ChatEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });

    let nl: number;
    while ((nl = buf.indexOf("\n")) !== -1) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      try {
        yield JSON.parse(line) as ChatEvent;
      } catch {
        // Partial or malformed line — skip rather than kill the stream.
      }
    }
  }

  const tail = buf.trim();
  if (tail) {
    try {
      yield JSON.parse(tail) as ChatEvent;
    } catch {
      /* ignore */
    }
  }
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
