import { encodeEvent, sleep, type ChatEvent } from "./events";
import { pickScript, toolLatency } from "./script";

/** Jitter so token cadence never looks metronomic. */
function tokenDelay(chunk: string) {
  const base = 16 + chunk.length * 4;
  if (/[.!?]$/.test(chunk)) return base + 190;
  if (/,$/.test(chunk)) return base + 70;
  if (chunk === "\n\n") return 240;
  return base + Math.random() * 22;
}

/** Split into word-ish chunks so streaming reads like generation, not typing. */
function chunks(text: string) {
  return text.split(/(\n\n|\s+)/).filter(Boolean);
}

/**
 * Deterministic replay. Emits exactly the same event shapes as the live
 * provider, with realistic tool latencies, so the UI has no idea which
 * backend it is attached to.
 */
export function scriptedStream(message: string, signal?: AbortSignal) {
  const script = pickScript(message);
  const started = Date.now();

  /**
   * `start` must return synchronously. If it returns a pending promise the
   * runtime waits for it before flushing response headers, which turns the
   * whole stream into one buffered payload delivered at the end.
   */
  return new ReadableStream<Uint8Array>({
    start(controller) {
      void produce(controller);
    },
  });

  async function produce(controller: ReadableStreamDefaultController<Uint8Array>) {
    const emit = (e: ChatEvent) => controller.enqueue(encodeEvent(e));
    const aborted = () => signal?.aborted;

    {
      try {
        await sleep(180);

        for (const step of script.steps) {
          if (aborted()) break;

          if (step.t === "status") {
            emit({ type: "status", text: step.text });
            await sleep(220);
          }

          if (step.t === "tool") {
            const id = `tc_${Math.random().toString(36).slice(2, 8)}`;
            emit({ type: "tool_call", id, tool: step.tool, args: step.args as Record<string, unknown> });
            const ms = toolLatency(step.tool);
            await sleep(ms);
            if (aborted()) break;
            emit({ type: "tool_result", id, tool: step.tool, result: step.result, ms });
            await sleep(120);
          }

          if (step.t === "confidence") {
            emit({ type: "confidence", value: step.value });
            await sleep(160);
          }

          if (step.t === "say") {
            for (const c of chunks(step.text)) {
              if (aborted()) break;
              emit({ type: "token", text: c });
              await sleep(tokenDelay(c));
            }
          }

          if (step.t === "escalate") {
            await sleep(300);
            emit({ type: "escalate", reason: step.reason, queue: step.queue });
          }
        }

        emit({
          type: "done",
          agent: script.agent,
          totalMs: Date.now() - started,
          source: "scripted",
        });
      } catch (err) {
        emit({ type: "error", message: err instanceof Error ? err.message : "stream failed" });
      } finally {
        controller.close();
      }
    }
  }
}
