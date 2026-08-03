"use client";

import { useState, type FormEvent } from "react";
import { ArrowUp, RotateCcw, Square } from "lucide-react";
import { ChatThread } from "@/components/chat/ChatThread";
import { useChatStream } from "@/components/chat/useChatStream";
import { SUGGESTIONS } from "@/lib/chat/script";
import { Panel } from "@/components/ui/Section";
import { cn } from "@/lib/utils";

/**
 * The real thing, not a video. Same route, same event stream and same UI the
 * console uses — it answers live when a model key is configured and replays a
 * scripted transcript when it is not.
 */
export function LiveDemo() {
  const [draft, setDraft] = useState("");
  const { items, status, running, source, send, stop, reset } = useChatStream();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft;
    setDraft("");
    void send(text);
  };

  return (
    <Panel className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="size-1.5 rounded-full bg-brand-300 animate-live-pulse" />
          <span className="label-mono text-paper">Solvix · web chat</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="label-mono">
            {source === "live" ? "answering live" : source === "scripted" ? "demo answer" : "ready"}
          </span>
          {items.length > 0 && (
            <button
              type="button"
              onClick={reset}
              className="label-mono flex items-center gap-1.5 transition-colors duration-200 hover:text-paper"
            >
              <RotateCcw className="size-3" />
              reset
            </button>
          )}
        </div>
      </div>

      <div className="h-[26rem] overflow-y-auto p-4 sm:h-[30rem] sm:p-6">
        {items.length === 0 ? (
          <div className="flex h-full flex-col justify-end">
            <p className="max-w-[46ch] text-[15px] leading-[1.7] text-muted">
              Ask about an order, a refund, a subscription or something broken.
              Watch what it checks first — and how sure it ends up.
            </p>
          </div>
        ) : (
          <ChatThread items={items} status={status} />
        )}
      </div>

      <div className="border-t border-line p-4 sm:px-6">
        <div className="mb-3 flex flex-wrap gap-2">
          {SUGGESTIONS.slice(0, 4).map((s) => (
            <button
              key={s}
              type="button"
              disabled={running}
              onClick={() => void send(s)}
              className="border border-line px-3 py-1.5 text-[12.5px] text-muted transition-colors duration-200 hover:border-brand-600 hover:text-paper disabled:opacity-40"
            >
              {s}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="flex items-center gap-2">
          <label htmlFor="solvix-demo-input" className="sr-only">
            Message Solvix
          </label>
          <input
            id="solvix-demo-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask Solvix something…"
            disabled={running}
            className="min-w-0 flex-1 border border-line bg-ink-700 px-3.5 py-2.5 text-[14px] text-paper placeholder:text-muted-dim focus:border-brand-600 focus:outline-none disabled:opacity-50"
          />
          {running ? (
            <button
              type="button"
              onClick={stop}
              aria-label="Stop generating"
              className="grid size-10 shrink-0 place-items-center border border-line text-muted transition-colors duration-200 hover:border-alert hover:text-alert"
            >
              <Square className="size-3.5" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Send message"
              className={cn(
                "grid size-10 shrink-0 place-items-center transition-colors duration-200",
                draft.trim()
                  ? "bg-paper text-ink-950 hover:bg-brand-300"
                  : "border border-line text-muted-dim",
              )}
            >
              <ArrowUp className="size-4" />
            </button>
          )}
        </form>
      </div>
    </Panel>
  );
}
