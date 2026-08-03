import { encodeEvent, type ChatEvent } from "./events";
import { hasLiveProvider, liveStream } from "./live-stream";
import { scriptedStream } from "./scripted-stream";

async function pump(
  src: ReadableStream<Uint8Array>,
  controller: ReadableStreamDefaultController<Uint8Array>,
  onChunk?: (text: string) => void,
) {
  const reader = src.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    if (onChunk) onChunk(decoder.decode(value, { stream: true }));
    controller.enqueue(value);
  }
}

/**
 * Picks the live provider when a key is configured, and falls back to the
 * scripted transcript on any failure — rate limit, auth, network — as long as
 * nothing has been streamed to the client yet. Once real tokens are out the
 * door we cannot rewind, so a late failure surfaces as an error event instead.
 */
export function chatStream(message: string, signal?: AbortSignal) {
  if (!hasLiveProvider()) return scriptedStream(message, signal);

  return new ReadableStream<Uint8Array>({
    start(controller) {
      void produce(controller);
    },
  });

  async function produce(controller: ReadableStreamDefaultController<Uint8Array>) {
    {
      let committed = false;

      try {
        await pump(liveStream(message, signal), controller, (text) => {
          if (text.includes('"type":"token"')) committed = true;
        });
        controller.close();
      } catch (err) {
        if (committed) {
          const e: ChatEvent = {
            type: "error",
            message: err instanceof Error ? err.message : "provider failed mid-stream",
          };
          controller.enqueue(encodeEvent(e));
          controller.close();
          return;
        }

        // Nothing user-visible has shipped yet — quietly serve the script.
        try {
          await pump(scriptedStream(message, signal), controller);
        } finally {
          controller.close();
        }
      }
    }
  }
}
