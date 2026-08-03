"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { Container } from "@/components/ui/Section";
import { cn, seededRandom } from "@/lib/utils";

const STAGES = [
  { id: "documents", label: "Documents", detail: "your files, as they are" },
  { id: "chunking", label: "Chunking", detail: "cut into readable pieces" },
  { id: "embedding", label: "Embedding", detail: "sorted by meaning" },
  { id: "vectordb", label: "Vector database", detail: "the searchable library" },
  { id: "retriever", label: "Retriever", detail: "finds the 4 best pieces" },
  { id: "llm", label: "LLM", detail: "reads only those pieces" },
  { id: "answer", label: "Answer", detail: "with its sources" },
] as const;

/** Deterministic 2-D projection of the corpus so SSR and client agree. */
const POINTS = Array.from({ length: 88 }, (_, i) => ({
  x: 8 + seededRandom(i + 1) * 84,
  y: 10 + seededRandom(i + 101) * 80,
  hit: [12, 31, 47, 63].includes(i),
}));

export function RagPipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const { reduced, t, d } = useMotionSafe();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length));
    setStage((cur) => (cur === next ? cur : next));
  });

  return (
    <section id="retrieval" className="border-t border-line">
      {/* Reduced motion gets the whole pipeline as a static list — no pinning. */}
      <div ref={ref} className={reduced ? "" : "h-[560vh]"}>
        <div className={cn(reduced ? "py-20" : "sticky top-0 h-screen overflow-hidden py-16 sm:py-20")}>
          <Container className="flex h-full flex-col">
            <div className="flex items-baseline gap-4 sm:gap-6">
              <span className="label-mono shrink-0 text-brand-300">03</span>
              <span className="label-mono">How it finds an answer</span>
              <span className="h-px flex-1 bg-line" />
              <span className="label-mono hidden shrink-0 tabular-nums sm:block">
                {String(stage + 1).padStart(2, "0")} / {STAGES.length}
              </span>
            </div>

            <h2 className="mt-6 max-w-[24ch] text-[length:var(--text-title)] font-semibold leading-[1.05] tracking-[-0.03em]">
              Nothing is answered from memory.
            </h2>

            {/* Stage rail */}
            <ol className="mt-8 flex gap-px overflow-x-auto border-y border-line py-3">
              {STAGES.map((s, i) => (
                <li key={s.id} className="flex min-w-fit items-center gap-3 pr-3">
                  <button
                    type="button"
                    onClick={() => setStage(i)}
                    className={cn(
                      "label-mono whitespace-nowrap transition-colors duration-300",
                      i === stage ? "text-brand-300" : i < stage ? "text-paper" : "",
                    )}
                  >
                    {s.label}
                  </button>
                  {i < STAGES.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-px w-6 transition-colors duration-300",
                        i < stage ? "bg-brand-600" : "bg-line",
                      )}
                    />
                  )}
                </li>
              ))}
            </ol>

            <div className="mt-6 flex items-center gap-4">
              <span className="text-[15px] text-paper">{STAGES[stage].label}</span>
              <span className="label-mono">{STAGES[stage].detail}</span>
            </div>

            <div className="relative mt-6 min-h-0 flex-1 border border-line bg-ink-900/50">
              <AnimatePresence mode="wait">
                <motion.div
                  key={STAGES[stage].id}
                  initial={{ opacity: 0, y: d(14) }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: d(-14) }}
                  transition={t({ duration: 0.35, ease: [0.16, 1, 0.3, 1] })}
                  className="absolute inset-0 overflow-auto p-5 sm:p-7"
                >
                  <StageView stage={stage} />
                </motion.div>
              </AnimatePresence>
            </div>

            {!reduced && (
              <p className="mt-4 label-mono shrink-0">
                keep scrolling to follow the steps
              </p>
            )}
          </Container>
        </div>
      </div>
    </section>
  );
}

function StageView({ stage }: { stage: number }) {
  const { t, d } = useMotionSafe();

  const fade = (i: number) => ({
    initial: { opacity: 0, y: d(10) },
    animate: { opacity: 1, y: 0 },
    transition: t({ duration: 0.4, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }),
  });

  if (stage === 0) {
    const docs = [
      ["Returns-Policy-2026.pdf", "PDF", "412 KB"],
      ["Warranty-Terms.docx", "DOCX", "96 KB"],
      ["support-faq.md", "MD", "34 KB"],
      ["Playbooks / Tier 2", "NOTION", "288 KB"],
    ];
    return (
      <div>
        <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
          Upload whatever you already have. PDFs, Word files, Markdown and
          Notion pages go in exactly as they are — no tidying up first.
        </p>
        <ul className="mt-6 grid gap-px bg-line sm:grid-cols-2">
          {docs.map(([name, fmt, size], i) => (
            <motion.li
              key={name}
              {...fade(i)}
              className="flex items-center justify-between gap-4 bg-ink-900 px-4 py-3.5"
            >
              <span className="truncate text-[14px] text-paper">{name}</span>
              <span className="label-mono shrink-0">
                {fmt} · {size}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    );
  }

  if (stage === 1) {
    const chunks = [
      "Items may be returned within 30 days of delivery, including items whose packaging has been opened…",
      "…opened, provided all accessories and the original case are present. Refunds are issued to the…",
      "…the original payment method within 5 working days of the item being scanned at our warehouse.",
      "Faulty items are covered separately under the warranty terms and are not subject to this window.",
    ];
    return (
      <div>
        <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
          Long documents get cut into short passages, split at the headings.
          Each piece overlaps the next a little, so a sentence that straddles
          the join doesn&apos;t get lost.
        </p>
        <div className="mt-6 space-y-px bg-line">
          {chunks.map((c, i) => (
            <motion.div key={i} {...fade(i)} className="bg-ink-900 p-4">
              <div className="flex items-center gap-3">
                <span className="label-mono text-brand-300">piece {i + 1}</span>
                <span className="label-mono">~380 words</span>
                {i > 0 && <span className="label-mono text-muted-dim">overlaps the last</span>}
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{c}</p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 2) {
    return (
      <div>
        <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
          Every piece gets turned into a list of numbers that captures what it
          means. Pieces about the same thing end up with similar numbers — which
          is how it finds the right passage even when the customer uses
          completely different words. This runs on your own server and costs
          nothing.
        </p>
        <div className="mt-6 space-y-px bg-line">
          {[0, 1, 2].map((i) => (
            <motion.div key={i} {...fade(i)} className="bg-ink-900 p-4">
              <span className="label-mono text-brand-300">piece {i + 1} →</span>
              <p className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-muted">
                [
                {Array.from({ length: 12 }, (_, k) =>
                  (seededRandom(i * 40 + k) * 2 - 1).toFixed(4),
                ).join(", ")}
                , … 372 more ]
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 3 || stage === 4) {
    const retrieving = stage === 4;
    return (
      <div className="grid h-full gap-6 lg:grid-cols-[1fr_20rem]">
        <div>
          <p className="max-w-[46ch] text-[14px] leading-relaxed text-muted">
            {retrieving
              ? "The customer's question gets placed on the same map. The four closest passages are pulled out — everything else is left behind and never reaches the AI."
              : "Every passage from your documents, laid out so that related ones sit near each other. Things about returns end up in one area, shipping in another."}
          </p>
          <svg viewBox="0 0 100 100" className="mt-5 aspect-square w-full max-w-[24rem]">
            <rect width="100" height="100" fill="none" stroke="var(--color-line)" strokeWidth="0.3" />
            {POINTS.map((p, i) => (
              <motion.circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={retrieving && p.hit ? 1.5 : 0.8}
                fill={retrieving && p.hit ? "var(--color-brand-300)" : "var(--color-line)"}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: retrieving && !p.hit ? 0.35 : 1, scale: 1 }}
                transition={t({ duration: 0.5, delay: (i % 20) * 0.012 })}
              />
            ))}
            {retrieving && (
              <>
                <motion.circle
                  cx="47"
                  cy="44"
                  r="2"
                  fill="var(--color-paper)"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={t({ duration: 0.4, ease: [0.16, 1, 0.3, 1] })}
                />
                {POINTS.filter((p) => p.hit).map((p, i) => (
                  <motion.line
                    key={i}
                    x1="47"
                    y1="44"
                    x2={p.x}
                    y2={p.y}
                    stroke="var(--color-brand-600)"
                    strokeWidth="0.35"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={t({ duration: 0.5, delay: 0.15 + i * 0.08 })}
                  />
                ))}
              </>
            )}
          </svg>
        </div>

        {retrieving && (
          <div className="border border-line self-start">
            <div className="border-b border-line px-4 py-2.5">
              <span className="label-mono text-brand-300">best 4 matches</span>
            </div>
            <ul className="divide-y divide-line-soft">
              {[
                ["Returns-Policy-2026.pdf p.2", "0.891"],
                ["Returns-Policy-2026.pdf p.3", "0.844"],
                ["Warranty-Terms.docx p.1", "0.702"],
                ["support-faq.md", "0.667"],
              ].map(([doc, score], i) => (
                <motion.li
                  key={doc}
                  {...fade(i)}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <span className="truncate text-[12px] text-paper">{doc}</span>
                  <span className="font-mono text-[11px] text-brand-300">{score}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  if (stage === 5) {
    return (
      <div>
        <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
          Now the AI gets handed a small packet: your four passages, whatever it
          looked up, and the customer&apos;s question. That&apos;s all it sees —
          it has nothing else to go on.
        </p>
        <div className="mt-6 border border-line">
          <div className="border-b border-line px-4 py-2.5">
            <span className="label-mono">what the AI is given</span>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-[1.8] text-muted">
            {`Rules      only use what's below · say so if unsure

From your  Returns-Policy-2026.pdf p.2
documents  Returns-Policy-2026.pdf p.3
           Warranty-Terms.docx p.1  ← doesn't agree

Looked up  invoice INV-77310 · $249.00 paid
           refundable · 11 days left

Customer   "Can I return it? I opened the box."`}
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
        Every sentence traces back to something in your documents. And when two
        of your own documents disagree, it has to say so — not quietly pick
        whichever one suits.
      </p>
      <motion.div {...fade(0)} className="mt-6 border border-brand-600/40 bg-ink-900 p-5">
        <p className="text-[15px] leading-[1.75] text-paper">
          I have to stop short of an answer here. Two of our own documents
          disagree: the 2026 returns policy says opened items are returnable for
          30 days, the warranty terms say 14. Your invoice is 19 days old, which
          lands between them. I&apos;m handing this to a human with both sources
          attached.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line-soft pt-4">
          <span className="label-mono">
            how sure it is <span className="text-warn">52%</span>
          </span>
          <span className="label-mono">your cut-off 60%</span>
          <span className="label-mono text-brand-300">→ passed to the billing team</span>
        </div>
      </motion.div>
    </div>
  );
}
