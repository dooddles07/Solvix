"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Wordmark } from "@/components/brand/Wordmark";
import { Container } from "@/components/ui/Section";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "#channels", label: "Channels" },
  { href: "#capabilities", label: "What it does" },
  { href: "#retrieval", label: "How it works" },
  { href: "#agents", label: "Assistants" },
  { href: "#pricing", label: "Pricing" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { t, d } = useMotionSafe();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <motion.header
      initial={{ y: d(-24), opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={t({ duration: 0.7, ease: [0.16, 1, 0.3, 1] })}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled ? "border-b border-line bg-ink-950/88 backdrop-blur-sm" : "border-b border-transparent",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label="Solvix home" className="shrink-0">
          <Wordmark size="sm" />
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-[13px] text-muted transition-colors duration-200 hover:text-paper"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/app/inbox"
            className="group hidden items-center gap-1.5 border border-line px-3.5 py-2 text-[13px] text-paper transition-colors duration-200 hover:border-brand-600 sm:inline-flex"
          >
            Open dashboard
            <ArrowUpRight className="size-3.5 text-brand-300 transition-transform duration-200 group-hover:translate-x-px group-hover:-translate-y-px" />
          </Link>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center border border-line md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </Container>

      {open && (
        <div className="border-t border-line bg-ink-950 md:hidden">
          <Container className="flex flex-col py-2">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="border-b border-line-soft py-3.5 text-[15px] text-muted"
              >
                {l.label}
              </a>
            ))}
            <Link href="/app/inbox" className="py-3.5 text-[15px] text-brand-300">
              Open dashboard
            </Link>
          </Container>
        </div>
      )}
    </motion.header>
  );
}
