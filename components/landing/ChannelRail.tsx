"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Globe, Mail } from "lucide-react";
import { MessengerIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { Panel } from "@/components/ui/Section";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";

const CHANNELS = [
  {
    id: "web",
    label: "Web chat",
    icon: Globe,
    transport: "Chat bubble on your site",
    latency: "180ms",
    raw: `{
  "session": "4f21c9",
  "text": "Do you ship to Norway?",
  "page": "/products/arc",
  "cart_value": 249.00,
  "referrer": "google/organic"
}`,
  },
  {
    id: "email",
    label: "Email",
    icon: Mail,
    transport: "Your support inbox",
    latency: "2.1s",
    raw: `From: p.raman@northloop.io
Subject: Refund for INV-77310
Message-Id: <a91f@northloop.io>
In-Reply-To: <7c2b@lumen.audio>

We opened the box to check the
colour and would like to return…`,
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    icon: WhatsAppIcon,
    transport: "WhatsApp Business number",
    latency: "340ms",
    raw: `{
  "wa_id": "447700900112",
  "type": "text",
  "text": { "body": "where is LA-48127?" },
  "timestamp": 1785424680
}`,
  },
  {
    id: "messenger",
    label: "Messenger",
    icon: MessengerIcon,
    transport: "Your Facebook page",
    latency: "410ms",
    raw: `{
  "sender": { "id": "9915530284" },
  "message": {
    "mid": "m_8Kd2…",
    "text": "left earcup cutting out"
  }
}`,
  },
] as const;

const NORMALIZED = `Conversation
  came in on    WhatsApp
  customer      M. Okafor
  been with us  since March 2024
  spent so far  $842.50
  past chats    6
  paid extras   Care Plus, pay by invoice
  asking about  where their order is`;

/**
 * The point of the section is that four very different message formats end up
 * as one tidy record — so everything downstream only has to understand one
 * thing, and adding a fifth channel is a small job rather than a rewrite.
 */
export function ChannelRail() {
  const [active, setActive] = useState(0);
  const { t, d } = useMotionSafe();
  const channel = CHANNELS[active];

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Channels">
        {CHANNELS.map((c, i) => {
          const Icon = c.icon;
          const on = i === active;
          return (
            <button
              key={c.id}
              role="tab"
              aria-selected={on}
              onClick={() => setActive(i)}
              className={cn(
                "group relative inline-flex items-center gap-2 border px-4 py-2.5 text-[13px] transition-colors duration-200",
                on
                  ? "border-brand-600 text-paper"
                  : "border-line text-muted hover:border-muted-dim hover:text-paper",
              )}
            >
              <Icon className={cn("size-3.5", on ? "text-brand-300" : "text-muted-dim")} />
              {c.label}
              {on && (
                <motion.span
                  layoutId="channel-underline"
                  className="absolute inset-x-0 -bottom-px h-px bg-brand-300"
                  transition={t({ duration: 0.35, ease: [0.16, 1, 0.3, 1] })}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
        <Panel className="p-5">
          <div className="flex items-center justify-between gap-4">
            <span className="label-mono">What arrives</span>
            <span className="label-mono text-muted-dim">{channel.latency}</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.pre
              key={channel.id}
              initial={{ opacity: 0, y: d(8) }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: d(-8) }}
              transition={t({ duration: 0.28, ease: [0.16, 1, 0.3, 1] })}
              className="mt-4 overflow-x-auto font-mono text-[12px] leading-[1.75] text-muted"
            >
              {channel.raw}
            </motion.pre>
          </AnimatePresence>
          <p className="mt-5 border-t border-line-soft pt-3 label-mono">
            {channel.transport}
          </p>
        </Panel>

        <div className="relative flex items-center justify-center gap-3 py-3 lg:w-28 lg:flex-col lg:py-0">
          <span className="label-mono shrink-0 lg:order-2">adapter</span>
          <svg
            viewBox="0 0 100 8"
            className="h-2 w-24 lg:order-1 lg:w-full"
            aria-hidden="true"
            preserveAspectRatio="none"
          >
            <line x1="0" y1="4" x2="100" y2="4" stroke="var(--color-line)" strokeWidth="1" />
            <line
              x1="0"
              y1="4"
              x2="100"
              y2="4"
              pathLength={100}
              stroke="var(--color-brand-300)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="16 84"
              style={{ animation: "solvix-thread 2.6s linear infinite" }}
            />
          </svg>
        </div>

        <Panel live className="p-5">
          <div className="flex items-center justify-between gap-4">
            <span className="label-mono text-brand-300">What Solvix sees</span>
            <span className="label-mono text-muted-dim">always the same</span>
          </div>
          <pre className="mt-4 overflow-x-auto font-mono text-[12px] leading-[1.75] text-paper">
            {NORMALIZED}
          </pre>
          <p className="mt-5 border-t border-line-soft pt-3 text-[13px] leading-relaxed text-muted">
            Same record every time, whichever app the message came from. Adding
            a fifth channel later is a small job, not a rebuild.
          </p>
        </Panel>
      </div>
    </div>
  );
}
