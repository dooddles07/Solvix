import { describe, expect, it } from "vitest";
import { encodeEvent, readEvents, type ChatEvent } from "./events";

describe("encodeEvent", () => {
  it("encodes an event as one JSON line terminated by a newline", () => {
    const event: ChatEvent = { type: "status", text: "Selecting tools" };
    const bytes = encodeEvent(event);
    const text = new TextDecoder().decode(bytes);
    expect(text).toBe(`${JSON.stringify(event)}\n`);
  });
});

describe("readEvents", () => {
  it("yields each event from a single-chunk NDJSON stream", async () => {
    const events: ChatEvent[] = [
      { type: "status", text: "Checking who's asking" },
      { type: "confidence", value: 0.94 },
      { type: "done", agent: "Customer Support", totalMs: 120, source: "scripted" },
    ];
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const e of events) controller.enqueue(encodeEvent(e));
        controller.close();
      },
    });

    const received: ChatEvent[] = [];
    for await (const e of readEvents(body)) received.push(e);

    expect(received).toEqual(events);
  });

  it("splits events delivered across multiple stream chunks", async () => {
    const first: ChatEvent = { type: "status", text: "Working" };
    const second: ChatEvent = { type: "confidence", value: 0.8 };
    const line1 = new TextDecoder().decode(encodeEvent(first));
    const line2 = new TextDecoder().decode(encodeEvent(second));
    const encoder = new TextEncoder();

    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        // Split mid-line to prove the buffer logic reassembles partial chunks.
        const combined = line1 + line2;
        const mid = Math.floor(combined.length / 2);
        controller.enqueue(encoder.encode(combined.slice(0, mid)));
        controller.enqueue(encoder.encode(combined.slice(mid)));
        controller.close();
      },
    });

    const received: ChatEvent[] = [];
    for await (const e of readEvents(body)) received.push(e);

    expect(received).toEqual([first, second]);
  });

  it("skips malformed lines instead of throwing", async () => {
    const good: ChatEvent = { type: "status", text: "ok" };
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode("not json\n"));
        controller.enqueue(encodeEvent(good));
        controller.close();
      },
    });

    const received: ChatEvent[] = [];
    for await (const e of readEvents(body)) received.push(e);

    expect(received).toEqual([good]);
  });
});
