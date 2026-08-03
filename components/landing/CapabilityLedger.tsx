"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";

type Capability = {
  index: string;
  name: string;
  claim: string;
  proof: { label: string; rows: [string, string][] };
};

const CAPABILITIES: Capability[] = [
  {
    index: "01",
    name: "Answers questions",
    claim:
      "It searches your help documents before it writes anything. If the answer isn't in there, it says so — rather than writing something that sounds right.",
    proof: {
      label: "searched your documents",
      rows: [
        ["Shipping-Matrix.md", "93% match"],
        ["Returns-Policy-2026.pdf p.2", "89% match"],
        ["support-faq.md", "67% match"],
        ["Warranty-Terms.docx", "not close enough"],
      ],
    },
  },
  {
    index: "02",
    name: "Looks up orders",
    claim:
      "It checks the real order — where it is, who's delivering it, whether it got held up — instead of repeating back what the customer just told it.",
    proof: {
      label: "checked order LA-48127",
      rows: [
        ["where it is", "on its way"],
        ["courier", "DHL"],
        ["tracking", "JD0142339911"],
        ["arriving", "Wed 5 Aug"],
      ],
    },
  },
  {
    index: "03",
    name: "Checks subscriptions",
    claim:
      "It knows what someone is on and when it renews — so when they ask to cancel, it can offer to pause instead of just letting them go.",
    proof: {
      label: "looked up the customer",
      rows: [
        ["plan", "Care Plus"],
        ["status", "active"],
        ["renews", "19 Aug 2026"],
        ["repair cost", "$40 vs $190"],
      ],
    },
  },
  {
    index: "04",
    name: "Tracks refund status",
    claim:
      "It reads the actual invoice, how they paid, and how long they've got left to return it. It will never quote a figure it hasn't checked.",
    proof: {
      label: "opened invoice INV-77310",
      rows: [
        ["paid", "$249.00"],
        ["card", "visa ****4417"],
        ["can be refunded", "yes"],
        ["days left to return", "11"],
      ],
    },
  },
  {
    index: "05",
    name: "Escalates to humans",
    claim:
      "It scores how sure it is on every reply. Below the line you set, it stops mid-answer and hands the chat over with everything it found attached.",
    proof: {
      label: "handed over chat cv_8811",
      rows: [
        ["how sure it was", "52%"],
        ["your cut-off", "60%"],
        ["why", "your documents disagree"],
        ["sent to", "the billing team"],
      ],
    },
  },
  {
    index: "06",
    name: "Writes the reply",
    claim:
      "It writes back the way the customer wrote in. A one-line WhatsApp message doesn't get five paragraphs of formal email in return.",
    proof: {
      label: "drafted a WhatsApp reply",
      rows: [
        ["tone", "casual, like theirs"],
        ["length", "42 words"],
        ["sources shown", "2"],
        ["opened with 'Hi'", "no — already mid-chat"],
      ],
    },
  },
];

/**
 * A ledger, not a feature grid. Rows are numbered and hairline-separated;
 * opening one reveals the actual trace behind the claim rather than an icon.
 */
export function CapabilityLedger() {
  const [open, setOpen] = useState<number | null>(0);
  const { t, d } = useMotionSafe();

  return (
    <div className="border-t border-line">
      {CAPABILITIES.map((c, i) => {
        const isOpen = open === i;
        return (
          <div key={c.index} className="border-b border-line">
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="group flex w-full items-center gap-4 py-5 text-left sm:gap-8"
            >
              <span
                className={cn(
                  "label-mono shrink-0 transition-colors duration-200",
                  isOpen ? "text-brand-300" : "group-hover:text-paper",
                )}
              >
                {c.index}
              </span>
              <span
                className={cn(
                  "flex-1 text-[19px] font-medium tracking-[-0.02em] transition-colors duration-200 sm:text-[22px]",
                  isOpen ? "text-paper" : "text-muted group-hover:text-paper",
                )}
              >
                {c.name}
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "relative size-3 shrink-0 transition-transform duration-300",
                  isOpen && "rotate-45",
                )}
              >
                <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
                <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={t({ duration: 0.42, ease: [0.16, 1, 0.3, 1] })}
                  className="overflow-hidden"
                >
                  <div className="grid gap-6 pb-8 sm:pl-[3.25rem] lg:grid-cols-[1fr_20rem]">
                    <p className="max-w-[40rem] text-[15px] leading-[1.7] text-muted">
                      {c.claim}
                    </p>

                    <div className="border border-line bg-ink-900/60">
                      <div className="border-b border-line px-4 py-2.5">
                        <span className="label-mono text-brand-300">{c.proof.label}</span>
                      </div>
                      <dl className="divide-y divide-line-soft">
                        {c.proof.rows.map(([k, v], ri) => (
                          <motion.div
                            key={k}
                            initial={{ opacity: 0, x: d(-6) }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={t({ duration: 0.3, delay: 0.08 + ri * 0.07 })}
                            className="flex items-center justify-between gap-4 px-4 py-2"
                          >
                            <dt className="font-mono text-[11px] text-muted-dim">{k}</dt>
                            <dd className="font-mono text-[11px] text-paper">{v}</dd>
                          </motion.div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
