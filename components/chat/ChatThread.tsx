"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { AlertTriangle, ArrowUpRight, UserRound } from "lucide-react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";
import { ConfidenceMeter } from "./ConfidenceMeter";
import { ToolCallCard } from "./ToolCallCard";
import type { ChatItem } from "./useChatStream";

export function ChatThread({
  items,
  status,
  className,
  autoScroll = true,
}: {
  items: ChatItem[];
  status: string | null;
  className?: string;
  autoScroll?: boolean;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  const { reduced } = useMotionSafe();

  useEffect(() => {
    if (!autoScroll) return;
    endRef.current?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "end",
    });
  }, [items, status, autoScroll, reduced]);

  return (
    <div className={cn("space-y-3", className)}>
      {items.map((item) => (
        <Item key={item.id} item={item} />
      ))}

      {status && (
        <div className="flex items-center gap-2.5 py-1">
          <span className="size-1.5 rounded-full bg-brand-300 animate-live-pulse" />
          <span className="label-mono">{status}</span>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}

function Item({ item }: { item: ChatItem }) {
  const { t, d } = useMotionSafe();

  if (item.kind === "tool") {
    return <ToolCallCard tool={item.tool} args={item.args} result={item.result} ms={item.ms} />;
  }

  if (item.kind === "user") {
    return (
      <motion.div
        initial={{ opacity: 0, y: d(8) }}
        animate={{ opacity: 1, y: 0 }}
        transition={t({ duration: 0.3, ease: [0.16, 1, 0.3, 1] })}
        className="flex justify-end"
      >
        <p className="max-w-[85%] border border-line bg-ink-800 px-4 py-2.5 text-[14px] leading-relaxed text-paper">
          {item.text}
        </p>
      </motion.div>
    );
  }

  if (item.kind === "escalate") {
    return (
      <motion.div
        initial={{ opacity: 0, y: d(8) }}
        animate={{ opacity: 1, y: 0 }}
        transition={t({ duration: 0.35, ease: [0.16, 1, 0.3, 1] })}
        className="flex items-start gap-3 border border-warn/40 bg-warn/[0.06] px-4 py-3"
        role="status"
      >
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warn" />
        <div className="min-w-0">
          <p className="text-[13px] text-paper">Passed to a person</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{item.reason}</p>
          <p className="label-mono mt-2 flex items-center gap-1 text-warn">
            {item.queue}
            <ArrowUpRight className="size-3" />
          </p>
        </div>
      </motion.div>
    );
  }

  if (item.kind === "error") {
    return (
      <p className="border border-alert/40 bg-alert/[0.06] px-4 py-2.5 text-[13px] text-alert">
        {item.message}
      </p>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: d(8) }}
      animate={{ opacity: 1, y: 0 }}
      transition={t({ duration: 0.3, ease: [0.16, 1, 0.3, 1] })}
    >
      <div className="flex items-center gap-2">
        <UserRound className="size-3 text-brand-300" />
        <span className="label-mono text-brand-300">{item.agent ?? "Solvix"}</span>
      </div>

      <div
        className="mt-2 whitespace-pre-wrap text-[14.5px] leading-[1.75] text-paper"
        aria-live="polite"
      >
        {item.text}
        {item.streaming && (
          <span
            aria-hidden="true"
            className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.15em] bg-brand-300 animate-caret"
          />
        )}
      </div>

      {item.confidence !== undefined && !item.streaming && (
        <ConfidenceMeter value={item.confidence} className="mt-3" />
      )}
    </motion.div>
  );
}
