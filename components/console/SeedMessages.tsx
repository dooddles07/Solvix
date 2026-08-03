"use client";

import { AlertTriangle, UserRound } from "lucide-react";
import { ConfidenceMeter } from "@/components/chat/ConfidenceMeter";
import { ToolCallCard } from "@/components/chat/ToolCallCard";
import type { Msg } from "@/lib/seed/conversations";

/** Renders the stored history of a conversation, above anything streaming live. */
export function SeedMessages({ messages }: { messages: Msg[] }) {
  return (
    <div className="space-y-3">
      {messages.map((m, i) => {
        if (m.kind === "tool") {
          return (
            <ToolCallCard
              key={i}
              tool={m.tool}
              args={m.args}
              result={m.result}
              ms={m.ms}
            />
          );
        }

        if (m.kind === "customer") {
          return (
            <div key={i} className="flex justify-end">
              <div className="max-w-[85%]">
                <p className="border border-line bg-ink-800 px-4 py-2.5 text-[14px] leading-relaxed text-paper">
                  {m.text}
                </p>
                <p className="label-mono mt-1.5 text-right">{m.at}</p>
              </div>
            </div>
          );
        }

        if (m.kind === "system") {
          return (
            <div
              key={i}
              className="flex items-start gap-3 border border-warn/40 bg-warn/[0.06] px-4 py-2.5"
            >
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warn" />
              <p className="text-[12.5px] leading-relaxed text-muted">{m.text}</p>
            </div>
          );
        }

        if (m.kind === "human") {
          return (
            <div key={i}>
              <div className="flex items-center gap-2">
                <span className="grid size-4 place-items-center rounded-full bg-good/20">
                  <span className="size-1.5 rounded-full bg-good" />
                </span>
                <span className="label-mono text-good">{m.author} · your team</span>
                <span className="label-mono">{m.at}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-[1.75] text-paper">
                {m.text}
              </p>
            </div>
          );
        }

        return (
          <div key={i}>
            <div className="flex items-center gap-2">
              <UserRound className="size-3 text-brand-300" />
              <span className="label-mono text-brand-300">{m.agent}</span>
              <span className="label-mono">{m.at}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-[1.75] text-paper">
              {m.text}
            </p>
            <ConfidenceMeter value={m.confidence} className="mt-3" />
          </div>
        );
      })}
    </div>
  );
}
