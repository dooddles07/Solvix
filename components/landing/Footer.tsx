import Link from "next/link";
import { Wordmark } from "@/components/brand/Wordmark";
import { Container } from "@/components/ui/Section";

const GROUPS = [
  {
    title: "Product",
    links: [
      { label: "Channels", href: "#channels" },
      { label: "What it does", href: "#capabilities" },
      { label: "How it works", href: "#retrieval" },
      { label: "Assistants", href: "#agents" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Dashboard",
    links: [
      { label: "Conversations", href: "/app/inbox" },
      { label: "How it's doing", href: "/app/analytics" },
      { label: "Your documents", href: "/app/knowledge" },
      { label: "Assistants", href: "/app/agents" },
      { label: "Its instructions", href: "/app/prompts" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line py-14">
      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark size="sm" />
            <p className="mt-4 max-w-[34ch] text-[13.5px] leading-relaxed text-muted">
              Answers your customers using your own help documents and your own
              order data — and knows when to hand over to a person.
            </p>
          </div>

          {GROUPS.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <p className="label-mono">{g.title}</p>
              <ul className="mt-4 space-y-2.5">
                {g.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-[13.5px] text-muted transition-colors duration-200 hover:text-paper"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="label-mono">Solvix · demo · sample data</p>
          <p className="label-mono">
            Deployed on Vercel · icons from Lucide &amp; Iconify
          </p>
        </div>
      </Container>
    </footer>
  );
}
