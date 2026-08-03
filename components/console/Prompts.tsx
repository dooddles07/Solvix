"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { RotateCcw, ShieldCheck } from "lucide-react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { Panel } from "@/components/ui/Section";
import { GUARDRAILS, PROMPT_VERSIONS, type PromptVersion } from "@/lib/seed/prompts";
import { cn } from "@/lib/utils";

const STATUS_COPY: Record<PromptVersion["status"], string> = {
  live: "In use",
  candidate: "Being tested",
  archived: "Retired",
};

/** Line-level diff between two versions. Whole-line granularity is enough here. */
function diff(a: string, b: string) {
  const prev = a.split("\n");
  const next = b.split("\n");
  const prevSet = new Set(prev);
  const nextSet = new Set(next);

  return {
    removed: prev.filter((l) => l.trim() && !nextSet.has(l)),
    added: next.filter((l) => l.trim() && !prevSet.has(l)),
  };
}

export function Prompts() {
  const [selected, setSelected] = useState(PROMPT_VERSIONS[1].id);
  const { t, d } = useMotionSafe();

  const live = PROMPT_VERSIONS.find((p) => p.status === "live")!;
  const current = PROMPT_VERSIONS.find((p) => p.id === selected)!;
  const changes = diff(live.body, current.body);
  const isLive = current.id === live.id;

  return (
    <div className="space-y-5">
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 className="text-[15px] text-paper">How the AI is told to behave</h2>
          <span className="label-mono">3 versions</span>
        </div>

        <ul className="divide-y divide-line">
          {PROMPT_VERSIONS.map((v) => {
            const on = v.id === selected;
            return (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => setSelected(v.id)}
                  aria-pressed={on}
                  className={cn(
                    "relative flex w-full flex-wrap items-center gap-x-5 gap-y-2 px-5 py-4 text-left transition-colors duration-200",
                    on ? "bg-ink-900" : "hover:bg-ink-900/50",
                  )}
                >
                  {on && <span className="absolute inset-y-0 left-0 w-px bg-brand-300" />}

                  <span className="font-mono text-[13px] text-paper">{v.version}</span>

                  <span
                    className={cn(
                      "label-mono border px-2 py-1",
                      v.status === "live"
                        ? "border-good/40 text-good"
                        : v.status === "candidate"
                          ? "border-brand-600/50 text-brand-300"
                          : "border-line text-muted-dim",
                    )}
                  >
                    {STATUS_COPY[v.status]}
                  </span>

                  <span className="min-w-[12rem] flex-1 text-[13px] text-muted">
                    {v.changeNote}
                  </span>

                  {v.traffic > 0 && (
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="label-mono">seeing</span>
                      <span className="font-mono text-[12px] tabular-nums text-paper">
                        {Math.round(v.traffic * 100)}%
                      </span>
                      <span className="hidden h-1 w-16 bg-ink-700 sm:block">
                        <span
                          className="block h-full bg-brand-600"
                          style={{ width: `${v.traffic * 100}%` }}
                        />
                      </span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <Panel>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
            <h2 className="text-[15px] text-paper">
              {current.version} · written by {current.author}
            </h2>
            {!isLive && (
              <button
                type="button"
                className="label-mono flex items-center gap-1.5 border border-line px-2.5 py-1.5 transition-colors duration-200 hover:border-brand-600 hover:text-paper"
              >
                <RotateCcw className="size-3" />
                make this the live one
              </button>
            )}
          </div>

          <pre className="overflow-x-auto p-5 font-mono text-[12px] leading-[1.85] text-muted">
            {current.body}
          </pre>

          {!isLive && (changes.added.length > 0 || changes.removed.length > 0) && (
            <div className="border-t border-line p-5">
              <span className="label-mono">what changed from {live.version}</span>
              <div className="mt-3 space-y-px">
                {changes.removed.map((line, i) => (
                  <motion.p
                    key={`r${i}`}
                    initial={{ opacity: 0, x: d(-6) }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={t({ duration: 0.3, delay: i * 0.04 })}
                    className="border-l-2 border-alert/60 bg-alert/[0.05] py-1 pl-3 font-mono text-[11.5px] text-muted"
                  >
                    − {line}
                  </motion.p>
                ))}
                {changes.added.map((line, i) => (
                  <motion.p
                    key={`a${i}`}
                    initial={{ opacity: 0, x: d(-6) }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={t({ duration: 0.3, delay: (changes.removed.length + i) * 0.04 })}
                    className="border-l-2 border-good/60 bg-good/[0.05] py-1 pl-3 font-mono text-[11.5px] text-paper"
                  >
                    + {line}
                  </motion.p>
                ))}
              </div>
            </div>
          )}
        </Panel>

        <div className="space-y-5">
          <Panel className="p-5">
            <span className="label-mono">How this version is performing</span>
            <dl className="mt-4 space-y-3.5">
              {[
                ["Handled without a person", `${(current.deflection * 100).toFixed(1)}%`, current.deflection > live.deflection],
                ["Needed a person", `${(current.escalation * 100).toFixed(1)}%`, current.escalation < live.escalation],
                ["Customer rating", `${current.csat.toFixed(1)}/5`, current.csat >= live.csat],
              ].map(([label, value, better]) => (
                <div key={label as string} className="flex items-baseline justify-between gap-3">
                  <dt className="text-[13px] text-muted">{label}</dt>
                  <dd
                    className={cn(
                      "font-mono text-[14px] tabular-nums",
                      isLive ? "text-paper" : better ? "text-good" : "text-warn",
                    )}
                  >
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            {!isLive && (
              <p className="mt-5 border-t border-line-soft pt-4 text-[12.5px] leading-relaxed text-muted">
                Better at closing chats on its own, slightly worse on customer
                rating. Worth watching another week before switching over.
              </p>
            )}
          </Panel>

          <Panel className="p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-3.5 text-brand-300" />
              <span className="label-mono text-brand-300">Hard rules it cannot break</span>
            </div>
            <ul className="mt-4 space-y-3">
              {GUARDRAILS.map((g) => (
                <li key={g.id} className="flex items-start justify-between gap-3">
                  <span className="text-[12.5px] leading-relaxed text-muted">{g.rule}</span>
                  <span className="label-mono shrink-0 tabular-nums">
                    {g.hits7d === 0 ? "never hit" : `${g.hits7d}×`}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-line-soft pt-4 text-[12.5px] leading-relaxed text-muted">
              The number is how many times that rule actually stopped the AI this
              week.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
