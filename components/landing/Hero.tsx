"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { KnotWeave } from "@/components/brand/KnotWeave";
import { RevealLines } from "@/components/motion/Reveal";
import { LiveTicker } from "@/components/motion/Ticker";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { Container } from "@/components/ui/Section";
import { HeroSignal } from "./HeroSignal";

export function Hero() {
  const { t, d } = useMotionSafe();

  return (
    <section className="relative overflow-hidden pt-32 pb-8 sm:pt-40 sm:pb-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-14rem] h-[46rem] w-[46rem] -translate-x-1/2 opacity-[0.55] sm:top-[-18rem] sm:h-[58rem] sm:w-[58rem]"
      >
        <KnotWeave className="size-full" />
      </div>

      <Container className="relative">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={t({ duration: 0.5 })}
          className="flex items-center gap-3"
        >
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full rounded-full bg-brand-300 animate-live-pulse" />
          </span>
          <span className="label-mono">AI customer support operating system</span>
        </motion.div>

        <h1 className="mt-7 text-[length:var(--text-display)] font-semibold leading-[0.95] tracking-[-0.04em]">
          <RevealLines
            lines={[
              "Reads your docs.",
              "Checks your orders.",
              <span key="k" className="signal-text">
                Knows when to stop.
              </span>,
            ]}
            delay={0.12}
          />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: d(16) }}
          animate={{ opacity: 1, y: 0 }}
          transition={t({ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] })}
          className="mt-8 max-w-[46rem] text-[16px] leading-[1.7] text-muted sm:text-[17px]"
        >
          Solvix answers your customers on web chat, email, WhatsApp and
          Messenger. It only uses your own help documents and your own order
          data — and when it isn&apos;t sure, it stops and passes the chat to
          someone on your team instead of guessing.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: d(16) }}
          animate={{ opacity: 1, y: 0 }}
          transition={t({ duration: 0.7, delay: 0.6, ease: [0.16, 1, 0.3, 1] })}
          className="mt-10 flex flex-wrap items-center gap-3"
        >
          <Link
            href="/app/inbox"
            className="group inline-flex items-center gap-2 bg-paper px-5 py-3 text-[14px] font-medium text-ink-950 transition-colors duration-200 hover:bg-brand-300"
          >
            Open the dashboard
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#demo"
            className="inline-flex items-center gap-2 border border-line px-5 py-3 text-[14px] text-paper transition-colors duration-200 hover:border-brand-600"
          >
            Ask it something
          </a>
          <span className="label-mono ml-1 hidden sm:inline">
            free to try · nothing to sign up for
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={t({ duration: 0.9, delay: 0.85 })}
          className="mt-14 border-t border-line pt-6 sm:mt-20"
        >
          <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
            <span className="label-mono">Customer messages answered so far</span>
            <LiveTicker
              base={4_192_806}
              perSecond={3}
              className="font-mono text-[15px] tabular-nums text-brand-300"
            />
          </div>

          <div className="-mx-1 mt-6 overflow-x-auto pb-2">
            <div className="min-w-[720px] px-1">
              <HeroSignal />
            </div>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}
