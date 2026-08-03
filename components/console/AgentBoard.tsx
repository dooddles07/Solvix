"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronRight, Play } from "lucide-react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { Panel } from "@/components/ui/Section";
import { AGENTS, AUTONOMY_COPY, type AgentSpec } from "@/lib/seed/agents";
import { TOOL_BY_ID } from "@/lib/seed/tools";
import { cn, formatMs } from "@/lib/utils";

/** A worked example per assistant, so "what it actually does" is concrete. */
const TRACES: Record<string, { step: string; detail: string; ms: number }[]> = {
  support: [
    { step: "Read the message", detail: "\"Do you ship to Norway?\"", ms: 4 },
    { step: "Searched your documents", detail: "Shipping-Matrix.md · 93% match", ms: 61 },
    { step: "Wrote the reply", detail: "38 words, 1 source shown", ms: 940 },
    { step: "Scored itself", detail: "97% sure — sent straight to the customer", ms: 12 },
  ],
  refunds: [
    { step: "Opened the invoice", detail: "INV-77310 · $249.00 · 11 days left", ms: 168 },
    { step: "Checked your policy", detail: "Two files disagree on the return window", ms: 74 },
    { step: "Scored itself", detail: "52% sure — under your 60% cut-off", ms: 9 },
    { step: "Handed it over", detail: "Sent to the billing team with both files", ms: 190 },
  ],
  orders: [
    { step: "Worked out who was asking", detail: "Matched the phone number to M. Okafor", ms: 148 },
    { step: "Looked up the order", detail: "LA-48127 · with DHL · due Wed", ms: 212 },
    { step: "Wrote the reply", detail: "Tracking number and the reason for the delay", ms: 260 },
    { step: "Scored itself", detail: "94% sure — sent straight to the customer", ms: 8 },
  ],
  leads: [
    { step: "Spotted a buying signal", detail: "\"40 units for a team rollout\"", ms: 22 },
    { step: "Found the account", detail: "Brightmark GmbH · $11,240 spent to date", ms: 152 },
    { step: "Priced it up", detail: "QT-3319 · $189/unit · 24% off", ms: 205 },
    { step: "Booked a call", detail: "20 min with Sofia, Thursday", ms: 244 },
  ],
  curator: [
    { step: "Reviewed yesterday's chats", detail: "4,820 conversations", ms: 6100 },
    { step: "Found weak spots", detail: "31 questions your documents answered badly", ms: 1200 },
    { step: "Flagged a clash", detail: "Returns policy vs warranty terms", ms: 340 },
    { step: "Drafted the fix", detail: "One new help page, waiting for your approval", ms: 760 },
  ],
};

export function AgentBoard() {
  const [open, setOpen] = useState<string | null>("refunds");
  const { t, d } = useMotionSafe();

  return (
    <div className="space-y-4">
      {AGENTS.map((agent) => (
        <AgentRow
          key={agent.id}
          agent={agent}
          open={open === agent.id}
          onToggle={() => setOpen(open === agent.id ? null : agent.id)}
          t={t}
          d={d}
        />
      ))}
    </div>
  );
}

function AgentRow({
  agent,
  open,
  onToggle,
  t,
  d,
}: {
  agent: AgentSpec;
  open: boolean;
  onToggle: () => void;
  t: (x: Record<string, unknown>) => Record<string, unknown>;
  d: (n: number) => number;
}) {
  const trace = TRACES[agent.id] ?? [];
  const needsApproval = agent.autonomy === "propose";

  return (
    <Panel live={open}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center gap-x-5 gap-y-3 p-5 text-left"
      >
        <span className="label-mono shrink-0 text-brand-300">{agent.index}</span>

        <span className="min-w-[10rem] flex-1">
          <span className="block text-[16px] text-paper">{agent.name}</span>
          <span className="label-mono mt-1 block">{agent.role}</span>
        </span>

        <span
          className={cn(
            "label-mono shrink-0 border px-2 py-1",
            needsApproval ? "border-warn/40 text-warn" : "border-good/40 text-good",
          )}
        >
          {AUTONOMY_COPY[agent.autonomy]}
        </span>

        <span className="hidden shrink-0 items-baseline gap-2 sm:flex">
          <span className="label-mono">today</span>
          <span className="font-mono text-[13px] tabular-nums text-paper">
            {agent.runs24h.toLocaleString("en-US")}
          </span>
        </span>

        <span className="hidden shrink-0 items-baseline gap-2 md:flex">
          <span className="label-mono">right</span>
          <span className="font-mono text-[13px] tabular-nums text-paper">
            {(agent.successRate * 100).toFixed(1)}%
          </span>
        </span>

        <ChevronRight
          className={cn(
            "size-4 shrink-0 text-muted-dim transition-transform duration-300",
            open && "rotate-90",
          )}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={t({ duration: 0.4, ease: [0.16, 1, 0.3, 1] })}
            className="overflow-hidden"
          >
            <div className="grid gap-px border-t border-line bg-line lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
              <div className="bg-ink-950 p-5">
                <p className="max-w-[60ch] text-[14px] leading-[1.7] text-muted">
                  {agent.description}
                </p>

                <div className="mt-6">
                  <span className="label-mono">Allowed to use</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {agent.tools.map((id) => (
                      <span
                        key={id}
                        className="inline-flex items-center gap-1.5 border border-line px-2.5 py-1.5 text-[12px] text-paper"
                      >
                        <Check className="size-3 text-good" />
                        {TOOL_BY_ID[id]?.name ?? id}
                      </span>
                    ))}
                  </div>
                </div>

                {needsApproval && (
                  <p className="mt-6 flex items-start gap-2.5 border border-warn/30 bg-warn/[0.05] px-4 py-3 text-[13px] leading-relaxed text-muted">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-warn" />
                    This one never finishes the job on its own. It works out what
                    should happen and then waits for someone on your team.
                  </p>
                )}
              </div>

              <div className="bg-ink-950 p-5">
                <div className="flex items-center gap-2">
                  <Play className="size-3 text-brand-300" />
                  <span className="label-mono text-brand-300">a real run, step by step</span>
                </div>

                <ol className="mt-4 space-y-px">
                  {trace.map((s, i) => (
                    <motion.li
                      key={s.step}
                      initial={{ opacity: 0, x: d(-8) }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={t({ duration: 0.35, delay: 0.08 + i * 0.09 })}
                      className="flex items-start gap-3 border-l border-line py-2.5 pl-4"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] text-paper">{s.step}</span>
                        <span className="mt-0.5 block text-[12px] leading-relaxed text-muted">
                          {s.detail}
                        </span>
                      </span>
                      <span className="label-mono shrink-0 tabular-nums">
                        {formatMs(s.ms)}
                      </span>
                    </motion.li>
                  ))}
                </ol>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Panel>
  );
}
