"use client";

import Link from "next/link";
import { Check, Minus } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

const TIERS = [
  {
    name: "Self-hosted",
    price: "$0",
    unit: "forever",
    blurb:
      "Copy it, plug in a free AI plan, put it online. No per-person pricing, no usage meter, no sales call.",
    cta: { label: "Deploy it yourself", href: "/app/inbox" },
    features: [
      "All four channels",
      "All five assistants",
      "Upload your own documents",
      "Use your own free AI account",
      "Community help",
    ],
    absent: ["We host the search for you", "Company sign-in and user syncing", "Long-term activity history"],
    emphasis: true,
  },
  {
    name: "Team",
    price: "$180",
    unit: "/ month",
    blurb:
      "We run the servers so you don't have to. For a support team that would rather not think about any of this.",
    cta: { label: "Start a trial", href: "/app/inbox" },
    features: [
      "Everything in Self-hosted",
      "We host the search for you",
      "We keep your documents indexed",
      "10 people on your team",
      "Email support, same working day",
    ],
    absent: ["Company sign-in and user syncing", "Choose where your data is stored"],
  },
  {
    name: "Enterprise",
    price: "Custom",
    unit: "annual",
    blurb:
      "For teams with legal and compliance to answer to. Choose where your data lives, how long it stays, and how much the AI can approve on its own.",
    cta: { label: "Talk to us", href: "/app/inbox" },
    features: [
      "Everything in Team",
      "Company sign-in and user syncing",
      "Choose where your data is stored",
      "Long-term activity history",
      "A named person you can call",
    ],
    absent: [],
  },
];

export function Pricing() {
  return (
    <div className="grid gap-px bg-line lg:grid-cols-3">
      {TIERS.map((tier, i) => (
        <Reveal key={tier.name} delay={i * 0.07}>
          <div
            className={cn(
              "flex h-full flex-col bg-ink-950 p-6 sm:p-7",
              tier.emphasis && "bg-ink-900",
            )}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="label-mono text-paper">{tier.name}</span>
              {tier.emphasis && (
                <span className="label-mono border border-brand-600/50 px-2 py-1 text-brand-300">
                  free forever
                </span>
              )}
            </div>

            <div className="mt-6 flex items-baseline gap-2">
              <span
                className={cn(
                  "text-[38px] font-semibold tracking-[-0.03em]",
                  tier.emphasis && "signal-text",
                )}
              >
                {tier.price}
              </span>
              <span className="label-mono">{tier.unit}</span>
            </div>

            <p className="mt-4 text-[14px] leading-relaxed text-muted">{tier.blurb}</p>

            <ul className="mt-7 space-y-2.5">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[13.5px] text-paper">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-brand-300" />
                  {f}
                </li>
              ))}
              {tier.absent.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-[13.5px] text-muted-dim">
                  <Minus className="mt-0.5 size-3.5 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>

            <Link
              href={tier.cta.href}
              className={cn(
                "mt-8 block border px-4 py-3 text-center text-[14px] transition-colors duration-200",
                tier.emphasis
                  ? "border-transparent bg-paper text-ink-950 hover:bg-brand-300"
                  : "border-line text-paper hover:border-brand-600",
              )}
            >
              {tier.cta.label}
            </Link>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
