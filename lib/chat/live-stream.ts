import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { encodeEvent, type ChatEvent } from "./events";
import { OPENAI_TOOLS, SYSTEM_PROMPT, runTool } from "./tool-runtime";

const CONFIDENCE_RE = /\[\[confidence:\s*([0-9.]+)\s*\]\]/i;
/** Longest a confidence marker can be — held back so it never leaks as tokens. */
const HOLDBACK = 24;

export function hasLiveProvider() {
  return Boolean(process.env.GROQ_API_KEY);
}

function client() {
  return new OpenAI({
    apiKey: process.env.GROQ_API_KEY,
    baseURL: "https://api.groq.com/openai/v1",
  });
}

/**
 * Real agentic loop against Groq's free tier: one tool-selection pass, tool
 * execution, then a streamed answer. Emits the same events as the scripted
 * provider. Throws on any failure so the caller can fall back.
 */
export function liveStream(message: string, signal?: AbortSignal) {
  const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  const started = Date.now();

  // `start` returns synchronously so headers flush immediately — see the note
  // in scripted-stream.ts.
  return new ReadableStream<Uint8Array>({
    start(controller) {
      void produce(controller);
    },
  });

  async function produce(controller: ReadableStreamDefaultController<Uint8Array>) {
    {
      const emit = (e: ChatEvent) => controller.enqueue(encodeEvent(e));
      const openai = client();

      const messages: ChatCompletionMessageParam[] = [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message },
      ];

      try {
        emit({ type: "status", text: "Selecting tools" });

        const plan = await openai.chat.completions.create(
          {
            model,
            messages,
            tools: OPENAI_TOOLS,
            tool_choice: "auto",
            temperature: 0.3,
          },
          { signal },
        );

        const choice = plan.choices[0]?.message;
        const calls = choice?.tool_calls ?? [];

        if (choice) messages.push(choice);

        for (const call of calls) {
          if (call.type !== "function") continue;
          let args: Record<string, unknown> = {};
          try {
            args = JSON.parse(call.function.arguments || "{}");
          } catch {
            args = {};
          }

          emit({ type: "tool_call", id: call.id, tool: call.function.name, args });

          const t0 = Date.now();
          const result = runTool(call.function.name, args);
          const ms = Date.now() - t0;

          emit({ type: "tool_result", id: call.id, tool: call.function.name, result, ms });

          messages.push({
            role: "tool",
            tool_call_id: call.id,
            content: JSON.stringify(result),
          });
        }

        emit({ type: "status", text: "Composing reply" });

        const stream = await openai.chat.completions.create(
          { model, messages, temperature: 0.4, stream: true },
          { signal },
        );

        let pending = "";
        let full = "";

        for await (const part of stream) {
          if (signal?.aborted) break;
          const delta = part.choices[0]?.delta?.content ?? "";
          if (!delta) continue;

          full += delta;
          pending += delta;

          // Hold back the tail so a partial confidence marker never streams out.
          if (pending.length > HOLDBACK) {
            const flush = pending.slice(0, pending.length - HOLDBACK);
            pending = pending.slice(pending.length - HOLDBACK);
            emit({ type: "token", text: flush });
          }
        }

        const match = full.match(CONFIDENCE_RE);
        const confidence = match ? Math.min(1, Math.max(0, parseFloat(match[1]))) : 0.75;

        const tail = pending.replace(CONFIDENCE_RE, "").trimEnd();
        if (tail) emit({ type: "token", text: tail });

        emit({ type: "confidence", value: confidence });

        if (confidence < 0.6) {
          emit({
            type: "escalate",
            reason: `Model confidence ${confidence.toFixed(2)} below 0.60`,
            queue: "Tier 2",
          });
        }

        emit({
          type: "done",
          agent: "Customer Support",
          totalMs: Date.now() - started,
          source: "live",
        });
      } catch (err) {
        controller.error(err);
        return;
      }

      controller.close();
    }
  }
}
