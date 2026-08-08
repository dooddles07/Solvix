"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { ArrowUp, Hand, Sparkles, Square } from "lucide-react";
import { ChatThread } from "@/components/chat/ChatThread";
import { useChatStream } from "@/components/chat/useChatStream";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { CONVERSATIONS, CHANNEL_LABEL } from "@/lib/seed/conversations";
import { cn } from "@/lib/utils";
import { ConversationList } from "./ConversationList";
import { InboxContext } from "./InboxContext";
import { SeedMessages } from "./SeedMessages";

type HumanReply = { id: string; text: string };

export function Inbox() {
  const [activeId, setActiveId] = useState(CONVERSATIONS[0].id);
  const [takenOver, setTakenOver] = useState(false);
  const [humanReplies, setHumanReplies] = useState<HumanReply[]>([]);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { t, d } = useMotionSafe();

  const { items, status, running, send, stop, reset } = useChatStream();
  const conversation = CONVERSATIONS.find((c) => c.id === activeId)!;

  // Switching conversations must not carry the previous thread's live state.
  useEffect(() => {
    reset();
    setTakenOver(false);
    setHumanReplies([]);
    setDraft("");
  }, [activeId, reset]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [humanReplies]);

  const takeOver = () => {
    stop();
    setTakenOver(true);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");

    if (takenOver) {
      setHumanReplies((prev) => [...prev, { id: Math.random().toString(36).slice(2), text }]);
    } else {
      void send(text);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
      <div className="shrink-0 border-b border-line xl:h-full xl:w-80 xl:overflow-y-auto xl:border-b-0 xl:border-r">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
          <span className="label-mono">6 conversations</span>
          <span className="label-mono text-warn">1 waiting</span>
        </div>
        <ConversationList activeId={activeId} onSelect={setActiveId} />
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="truncate text-[14.5px] text-paper">{conversation.subject}</p>
            <p className="label-mono mt-1">
              {conversation.customer.name} · {CHANNEL_LABEL[conversation.channel]} ·{" "}
              {conversation.customer.tier}
            </p>
          </div>

          {takenOver ? (
            <motion.span
              initial={{ opacity: 0, y: d(-6) }}
              animate={{ opacity: 1, y: 0 }}
              transition={t({ duration: 0.3 })}
              className="label-mono flex items-center gap-2 border border-good/40 px-2.5 py-1.5 text-good"
            >
              <Hand className="size-3" />
              you&apos;re replying now
            </motion.span>
          ) : (
            <button
              type="button"
              onClick={takeOver}
              className="label-mono flex items-center gap-2 border border-line px-2.5 py-1.5 transition-colors duration-200 hover:border-good hover:text-good"
            >
              <Hand className="size-3" />
              take over
            </button>
          )}
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          <SeedMessages messages={conversation.messages} />

          {items.length > 0 && (
            <div className="mt-3 border-t border-line-soft pt-3">
              <ChatThread items={items} status={status} autoScroll={!takenOver} />
            </div>
          )}

          {humanReplies.map((r) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: d(8) }}
              animate={{ opacity: 1, y: 0 }}
              transition={t({ duration: 0.3, ease: [0.16, 1, 0.3, 1] })}
              className="mt-3"
            >
              <div className="flex items-center gap-2">
                <span className="grid size-4 place-items-center rounded-full bg-good/20">
                  <span className="size-1.5 rounded-full bg-good" />
                </span>
                <span className="label-mono text-good">you · sent</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-[1.75] text-paper">
                {r.text}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="border-t border-line p-3 sm:p-4">
          {running && !takenOver && (
            <div className="mb-2.5 flex items-center justify-between gap-3 border border-brand-600/40 bg-ink-900 px-3 py-2">
              <span className="label-mono text-brand-300">the AI is typing a reply</span>
              <button
                type="button"
                onClick={takeOver}
                className="label-mono text-paper underline underline-offset-2 hover:text-good"
              >
                cut in and reply yourself
              </button>
            </div>
          )}

          <form onSubmit={submit} className="flex items-center gap-2">
            <label htmlFor="inbox-composer" className="sr-only">
              {takenOver ? "Write your reply" : "Send a message as the customer"}
            </label>
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center border",
                takenOver ? "border-good/40 text-good" : "border-line text-brand-300",
              )}
              title={takenOver ? "Replying as you" : "Sending as the customer"}
            >
              {takenOver ? <Hand className="size-3.5" /> : <Sparkles className="size-3.5" />}
            </span>

            <input
              id="inbox-composer"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                takenOver
                  ? "Type your reply to the customer…"
                  : "Type as the customer and let the AI answer…"
              }
              className="min-w-0 flex-1 border border-line bg-ink-700 px-3.5 py-2.5 text-[14px] text-paper placeholder:text-muted-dim focus:border-brand-600 focus:outline-none"
            />

            {running ? (
              <button
                type="button"
                onClick={stop}
                aria-label="Stop the AI"
                className="grid size-10 shrink-0 place-items-center border border-line text-muted transition-colors duration-200 hover:border-alert hover:text-alert"
              >
                <Square className="size-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label="Send"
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
      </div>

      <InboxContext conversation={conversation} />
    </div>
  );
}
