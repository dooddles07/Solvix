import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Nav } from "@/components/landing/Nav";
import { Hero } from "@/components/landing/Hero";
import { ChannelRail } from "@/components/landing/ChannelRail";
import { CapabilityLedger } from "@/components/landing/CapabilityLedger";
import { RagPipeline } from "@/components/landing/RagPipeline";
import { AgentRoster } from "@/components/landing/AgentRoster";
import { ToolCallStrip } from "@/components/landing/ToolCallStrip";
import { LiveDemo } from "@/components/landing/LiveDemo";
import { Pricing } from "@/components/landing/Pricing";
import { Faq } from "@/components/landing/Faq";
import { Footer } from "@/components/landing/Footer";
import { Container, Section } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />

        <Section
          id="channels"
          index="01"
          eyebrow="Channels"
          title="Four front doors, one conversation."
          lede="A WhatsApp message looks nothing like an email. Solvix tidies all four into the same shape first, so everything after it works the same way."
        >
          <ChannelRail />
        </Section>

        <Section
          id="capabilities"
          index="02"
          eyebrow="What it does"
          title="Six jobs, and receipts for each one."
          lede="Open any row to see what it actually looked up, what came back, and how sure it was."
        >
          <CapabilityLedger />
        </Section>

        <RagPipeline />

        <Section
          id="agents"
          index="04"
          eyebrow="Assistants"
          title="Five assistants, each allowed to do different things."
          lede="The refunds assistant can work out what a customer is owed, but a person still has to approve the money. That line is set by you, not by the AI."
        >
          <AgentRoster />
        </Section>

        <Section
          id="tools"
          index="05"
          eyebrow="What it can look up"
          title="Eight things it can check for itself."
          lede="Anything it tells a customer about an order, invoice or account comes from one of these. It never fills in the details from memory."
        >
          <ToolCallStrip />
        </Section>

        <Section
          id="demo"
          index="06"
          eyebrow="Try it"
          title="Ask it something."
          lede="This is the real chat window, not a video. Ask about an order, a refund or a broken product and watch what it checks before it answers."
        >
          <LiveDemo />
        </Section>

        <Section
          id="console"
          index="07"
          eyebrow="Your dashboard"
          title="Everything it did, in one place."
          lede="Read any conversation, see how it's performing, step in whenever you want, and change how it talks."
        >
          <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Conversations", "Every chat from all four channels, and what it checked before replying.", "/app/inbox"],
              ["How it's doing", "How many it handled, how fast, and how often it needed help.", "/app/analytics"],
              ["Your documents", "Drop in a file and watch it become something the AI can search.", "/app/knowledge"],
              ["Assistants", "What each one is allowed to do, and how well it's doing it.", "/app/agents"],
              ["Its instructions", "Change how it talks, test a new version, roll back if it's worse.", "/app/prompts"],
              ["Step in anytime", "Cut the AI off mid-sentence and reply yourself.", "/app/inbox"],
            ].map(([title, blurb, href], i) => (
              <Reveal key={title} delay={i * 0.05}>
                <Link
                  href={href}
                  className="group flex h-full flex-col justify-between gap-8 bg-ink-950 p-6 transition-colors duration-200 hover:bg-ink-900"
                >
                  <div>
                    <h3 className="text-[17px] font-medium text-paper">{title}</h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{blurb}</p>
                  </div>
                  <ArrowRight className="size-4 text-muted-dim transition-all duration-200 group-hover:translate-x-1 group-hover:text-brand-300" />
                </Link>
              </Reveal>
            ))}
          </div>
        </Section>

        <Section
          id="pricing"
          index="08"
          eyebrow="Pricing"
          title="Free if you run it yourself."
          lede="You get the whole thing either way. Paid plans exist so you don't have to run the servers — not to unlock features."
        >
          <Pricing />
        </Section>

        <Section index="09" eyebrow="Questions" title="The ones people actually ask.">
          <Faq />
        </Section>

        <section className="border-t border-line py-24 sm:py-32">
          <Container>
            <Reveal>
              <h2 className="max-w-[18ch] text-[length:var(--text-display)] font-semibold leading-[0.95] tracking-[-0.04em]">
                Stop answering the <span className="signal-text">same question</span>.
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="mt-10 flex flex-wrap items-center gap-3">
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
                  Ask it something first
                </a>
              </div>
            </Reveal>
          </Container>
        </section>
      </main>
      <Footer />
    </>
  );
}
