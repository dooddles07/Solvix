"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  BarChart3,
  Bot,
  FileText,
  MessagesSquare,
  ScrollText,
} from "lucide-react";
import { Wordmark } from "@/components/brand/Wordmark";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/app/inbox", label: "Conversations", icon: MessagesSquare },
  { href: "/app/analytics", label: "How it's doing", icon: BarChart3 },
  { href: "/app/knowledge", label: "Your documents", icon: FileText },
  { href: "/app/agents", label: "Assistants", icon: Bot },
  { href: "/app/prompts", label: "Its instructions", icon: ScrollText },
];

export function ConsoleShell({
  title,
  subtitle,
  children,
  bleed = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  /** Inbox needs a full-height, non-scrolling body. */
  bleed?: boolean;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="shrink-0 border-b border-line lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-4 px-4 py-3.5 lg:px-5">
          <Link href="/" aria-label="Solvix home">
            <Wordmark size="sm" />
          </Link>
          <Link
            href="/"
            className="label-mono flex items-center gap-1.5 transition-colors duration-200 hover:text-paper lg:hidden"
          >
            <ArrowLeft className="size-3" />
            site
          </Link>
        </div>

        <nav
          aria-label="Console"
          className="flex gap-px overflow-x-auto border-t border-line lg:flex-col lg:overflow-x-visible lg:border-t-0 lg:px-3 lg:pt-2"
        >
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex shrink-0 items-center gap-2.5 px-4 py-3 text-[13.5px] transition-colors duration-200 lg:px-3 lg:py-2.5",
                  active ? "text-paper" : "text-muted hover:text-paper",
                )}
              >
                <Icon
                  className={cn("size-4 shrink-0", active ? "text-brand-300" : "text-muted-dim")}
                />
                <span className="whitespace-nowrap">{item.label}</span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-px bg-brand-300 lg:inset-y-0 lg:left-auto lg:right-[-13px] lg:h-auto lg:w-px" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden border-t border-line px-5 py-4 lg:block">
          <Link
            href="/"
            className="label-mono flex items-center gap-1.5 transition-colors duration-200 hover:text-paper"
          >
            <ArrowLeft className="size-3" />
            back to site
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <h1 className="text-[19px] font-medium tracking-[-0.02em]">{title}</h1>
            {subtitle && <p className="mt-1 text-[13px] text-muted">{subtitle}</p>}
          </div>

          <dl className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Stat label="waiting" value="3" />
            <Stat label="replies in" value="1.02s" />
            <div className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-good animate-live-pulse" />
              <span className="label-mono text-good">running</span>
            </div>
          </dl>
        </header>

        <main
          className={cn(
            "min-w-0 flex-1",
            bleed ? "flex min-h-0 flex-col" : "grid-field px-4 py-6 sm:px-6 sm:py-8",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="label-mono">{label}</dt>
      <dd className="font-mono text-[12px] tabular-nums text-paper">{value}</dd>
    </div>
  );
}
