"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { Container } from "@/components/ui/Section";
import { cn } from "@/lib/utils";
import { StageView } from "./RagPipelineStages";

const STAGES = [
  { id: "documents", label: "Documents", detail: "your files, as they are" },
  { id: "chunking", label: "Chunking", detail: "cut into readable pieces" },
  { id: "embedding", label: "Embedding", detail: "sorted by meaning" },
  { id: "vectordb", label: "Vector database", detail: "the searchable library" },
  { id: "retriever", label: "Retriever", detail: "finds the 4 best pieces" },
  { id: "llm", label: "LLM", detail: "reads only those pieces" },
  { id: "answer", label: "Answer", detail: "with its sources" },
] as const;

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
