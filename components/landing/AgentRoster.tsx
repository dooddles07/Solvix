"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AGENTS, AUTONOMY_COPY } from "@/lib/seed/agents";
import { TOOL_BY_ID } from "@/lib/seed/tools";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";

/**
 * Five agents, one selected at a time. Selecting one lights the tools it is
 * allowed to call — the interesting claim is the boundary, not the count.
 */
export function AgentRoster() {
  const [active, setActive] = useState(0);
  const { t, d } = useMotionSafe();
  const agent = AGENTS[active];

  return (
    <div className="grid gap-px bg-line lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <ul className="grid bg-line gap-px">
        {AGENTS.map((a, i) => {
          const on = i === active;
          return (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-pressed={on}
                className={cn(
                  "group relative flex w-full items-center gap-4 bg-ink-950 px-4 py-4 text-left transition-colors duration-200",
                  on ? "bg-ink-900" : "hover:bg-ink-900/60",
                )}
              >
                {on && (
                  <motion.span
                    layoutId="agent-marker"
                    className="absolute inset-y-0 left-0 w-px bg-brand-300"
                    transition={t({ duration: 0.35, ease: [0.16, 1, 0.3, 1] })}
                  />
                )}
                <span
                  className={cn(
                    "label-mono shrink-0",
                    on ? "text-brand-300" : "group-hover:text-paper",
                  )}
                >
                  {a.index}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block truncate text-[15px] transition-colors duration-200",
                      on ? "text-paper" : "text-muted group-hover:text-paper",
                    )}
                  >
                    {a.name}
                  </span>
                  <span className="label-mono mt-1 block">{a.role}</span>
                </span>
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    a.autonomy === "propose" ? "bg-warn" : "bg-good",
                  )}
                  title={AUTONOMY_COPY[a.autonomy]}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="bg-ink-950 p-6 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: d(12) }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: d(-12) }}
            transition={t({ duration: 0.32, ease: [0.16, 1, 0.3, 1] })}
          >
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <h3 className="text-[22px] font-medium tracking-[-0.02em]">{agent.name}</h3>
              <span
                className={cn(
                  "label-mono border px-2 py-1",
                  agent.autonomy === "propose"
                    ? "border-warn/40 text-warn"
                    : "border-good/40 text-good",
                )}
              >
                {AUTONOMY_COPY[agent.autonomy]}
              </span>
              <span className="label-mono">{agent.model}</span>
            </div>

            <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.7] text-muted">
              {agent.description}
            </p>

            <div className="mt-7">
              <span className="label-mono">Allowed to use</span>
              <div className="mt-3 flex flex-wrap gap-2">
                {agent.tools.map((id, i) => (
                  <motion.span
                    key={id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={t({ duration: 0.3, delay: i * 0.06 })}
                    className="border border-line px-2.5 py-1.5 font-mono text-[11px] text-paper"
                  >
                    {TOOL_BY_ID[id]?.name ?? id}
                  </motion.span>
                ))}
                <span className="border border-dashed border-line-soft px-2.5 py-1.5 font-mono text-[11px] text-muted-dim">
                  nothing else
                </span>
              </div>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
              {[
                ["Chats today", agent.runs24h.toLocaleString("en-US")],
                ["Got it right", `${(agent.successRate * 100).toFixed(1)}%`],
                ["Reply speed", `${(agent.avgLatencyMs / 1000).toFixed(2)}s`],
                ["Needed help", `${(agent.escalationRate * 100).toFixed(1)}%`],
              ].map(([k, v]) => (
                <div key={k} className="bg-ink-900 px-4 py-3.5">
                  <dt className="label-mono">{k}</dt>
                  <dd className="mt-1.5 font-mono text-[16px] tabular-nums text-paper">{v}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 label-mono">
              passes work to{" "}
              <span className="text-brand-300">{agent.handoffTo.join(" · ")}</span>
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
