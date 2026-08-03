"use client";

import { useCallback, useRef, useState } from "react";
import { readEvents } from "@/lib/chat/events";

export type ChatItem =
  | { kind: "user"; id: string; text: string }
  | {
      kind: "assistant";
      id: string;
      text: string;
      confidence?: number;
      agent?: string;
      streaming: boolean;
    }
  | {
      kind: "tool";
      id: string;
      tool: string;
      args: Record<string, unknown>;
      result?: unknown;
      ms?: number;
    }
  | { kind: "escalate"; id: string; reason: string; queue: string }
  | { kind: "error"; id: string; message: string };

const uid = () => Math.random().toString(36).slice(2, 9);

/**
 * Drives /api/chat. Identical regardless of which backend answers — the route
 * decides between the live model and the scripted transcript, and both emit
 * the same events.
 */
export function useChatStream(initial: ChatItem[] = []) {
  const [items, setItems] = useState<ChatItem[]>(initial);
  const [status, setStatus] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [source, setSource] = useState<"live" | "scripted" | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setRunning(false);
    setStatus(null);
    setItems((prev) =>
      prev.map((i) => (i.kind === "assistant" && i.streaming ? { ...i, streaming: false } : i)),
    );
  }, []);

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || running) return;

      const controller = new AbortController();
      abortRef.current = controller;

      setItems((prev) => [...prev, { kind: "user", id: uid(), text: message }]);
      setRunning(true);
      setStatus("Thinking");

      const assistantId = uid();
      let opened = false;

      const openAssistant = () => {
        if (opened) return;
        opened = true;
        setItems((prev) => [
          ...prev,
          { kind: "assistant", id: assistantId, text: "", streaming: true },
        ]);
      };

      const patchAssistant = (fn: (a: Extract<ChatItem, { kind: "assistant" }>) => ChatItem) =>
        setItems((prev) =>
          prev.map((i) => (i.kind === "assistant" && i.id === assistantId ? fn(i) : i)),
        );

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) throw new Error(`stream failed (${res.status})`);

        for await (const ev of readEvents(res.body)) {
          switch (ev.type) {
            case "status":
              setStatus(ev.text);
              break;

            case "tool_call":
              setItems((prev) => [
                ...prev,
                { kind: "tool", id: ev.id, tool: ev.tool, args: ev.args },
              ]);
              break;

            case "tool_result":
              setItems((prev) =>
                prev.map((i) =>
                  i.kind === "tool" && i.id === ev.id
                    ? { ...i, result: ev.result, ms: ev.ms }
                    : i,
                ),
              );
              break;

            case "token":
              openAssistant();
              setStatus(null);
              patchAssistant((a) => ({ ...a, text: a.text + ev.text }));
              break;

            case "confidence":
              openAssistant();
              patchAssistant((a) => ({ ...a, confidence: ev.value }));
              break;

            case "escalate":
              setItems((prev) => [
                ...prev,
                { kind: "escalate", id: uid(), reason: ev.reason, queue: ev.queue },
              ]);
              break;

            case "done":
              setSource(ev.source);
              patchAssistant((a) => ({ ...a, streaming: false, agent: ev.agent }));
              break;

            case "error":
              setItems((prev) => [
                ...prev,
                { kind: "error", id: uid(), message: ev.message },
              ]);
              break;
          }
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setItems((prev) => [
            ...prev,
            {
              kind: "error",
              id: uid(),
              message: err instanceof Error ? err.message : "connection lost",
            },
          ]);
        }
      } finally {
        patchAssistant((a) => ({ ...a, streaming: false }));
        setRunning(false);
        setStatus(null);
        abortRef.current = null;
      }
    },
    [running],
  );

  const reset = useCallback(() => {
    stop();
    setItems(initial);
    // `initial` is a literal at every call site, so this is intentionally not
    // in the dep list — resetting must not re-run when the array identity flips.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stop]);

  return { items, status, running, source, send, stop, reset };
}
