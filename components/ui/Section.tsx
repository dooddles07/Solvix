import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/Reveal";

export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-[1180px] px-5 sm:px-8", className)}>
      {children}
    </div>
  );
}

/**
 * Every section carries a numbered mono index and a hairline rule instead of a
 * card. The number is load-bearing — it tells you where you are in the story.
 */
export function Section({
  index,
  eyebrow,
  title,
  lede,
  children,
  className,
  id,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("border-t border-line py-20 sm:py-28", className)}>
      <Container>
        <Reveal>
          <div className="flex items-baseline gap-4 sm:gap-6">
            <span className="label-mono text-brand-300 shrink-0">{index}</span>
            <span className="label-mono">{eyebrow}</span>
            <span className="h-px flex-1 bg-line" />
          </div>
        </Reveal>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end">
          <Reveal delay={0.05}>
            <h2 className="text-[length:var(--text-title)] font-semibold leading-[1.05] tracking-[-0.03em] text-balance">
              {title}
            </h2>
          </Reveal>
          {lede && (
            <Reveal delay={0.1}>
              <p className="text-[15px] leading-relaxed text-muted lg:pb-1">{lede}</p>
            </Reveal>
          )}
        </div>

        <div className="mt-12 sm:mt-16">{children}</div>
      </Container>
    </section>
  );
}

/** Hairline panel with corner ticks — the system's replacement for a card. */
export function Panel({
  children,
  className,
  live = false,
}: {
  children: ReactNode;
  className?: string;
  live?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative border border-line bg-ink-900/60",
        live && "border-brand-600/40",
        className,
      )}
    >
      <Tick className="-left-px -top-px" live={live} />
      <Tick className="-right-px -top-px rotate-90" live={live} />
      <Tick className="-bottom-px -right-px rotate-180" live={live} />
      <Tick className="-bottom-px -left-px -rotate-90" live={live} />
      {children}
    </div>
  );
}

function Tick({ className, live }: { className?: string; live?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute size-2 border-l border-t", className)}
      style={{ borderColor: live ? "var(--color-brand-300)" : "var(--color-brand-600)" }}
    />
  );
}
