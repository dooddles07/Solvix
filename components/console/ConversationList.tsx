"use client";

import { Globe, Mail } from "lucide-react";
import { MessengerIcon, WhatsAppIcon } from "@/components/ui/BrandIcons";
import { CONVERSATIONS, type Channel, type Conversation } from "@/lib/seed/conversations";
import { cn, confidenceTone, relTime } from "@/lib/utils";

const ICON: Record<Channel, React.ComponentType<{ className?: string }>> = {
  web: Globe,
  email: Mail,
  whatsapp: WhatsAppIcon,
  messenger: MessengerIcon,
};

const STATE_COPY: Record<Conversation["state"], string> = {
  ai: "AI is handling it",
  escalated: "Waiting for a person",
  human: "A person replied",
  resolved: "Sorted",
};

const DOT: Record<"good" | "warn" | "alert", string> = {
  good: "bg-good",
  warn: "bg-warn",
  alert: "bg-alert",
};

export function ConversationList({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <ul className="divide-y divide-line">
      {CONVERSATIONS.map((c) => {
        const Icon = ICON[c.channel];
        const active = c.id === activeId;
        return (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onSelect(c.id)}
              aria-current={active ? "true" : undefined}
              className={cn(
                "relative w-full px-4 py-3.5 text-left transition-colors duration-200",
                active ? "bg-ink-900" : "hover:bg-ink-900/50",
              )}
            >
              {active && <span className="absolute inset-y-0 left-0 w-px bg-brand-300" />}

              <div className="flex items-center gap-2.5">
                <Icon className="size-3.5 shrink-0 text-muted-dim" />
                <span className="min-w-0 flex-1 truncate text-[13.5px] text-paper">
                  {c.customer.name}
                </span>
                {c.unread && <span className="size-1.5 shrink-0 rounded-full bg-brand-300" />}
                <span className="label-mono shrink-0">{relTime(c.minutesAgo)}</span>
              </div>

              <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted">
                {c.preview}
              </p>

              <div className="mt-2.5 flex items-center gap-2">
                <span
                  className={cn("size-1.5 shrink-0 rounded-full", DOT[confidenceTone(c.confidence)])}
                />
                <span className="label-mono">{STATE_COPY[c.state]}</span>
              </div>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
