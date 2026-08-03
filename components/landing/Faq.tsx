const FAQS = [
  {
    q: "What does it cost to run?",
    a: "Nothing, if you host it yourself. It runs on Vercel's free plan, and it works with the free AI plans from Groq and Google — neither of which asks for a card. You only start paying once you're busy enough to outgrow them.",
  },
  {
    q: "What happens when it gets something wrong?",
    a: "It's built to notice before you do. Every reply comes with a score for how sure it is, and below the line you set it stops mid-answer and hands the chat to your team — with what it read, what it looked up and why it hesitated all attached. Your team picks up a conversation, not a mystery.",
  },
  {
    q: "Will it invent order numbers or prices?",
    a: "It can't quote a number it hasn't looked up. Order details, invoice totals and refund deadlines all come from checking your systems, and it's told plainly never to state a figure without checking first. When it finds nothing, it says so.",
  },
  {
    q: "What if two of my documents contradict each other?",
    a: "It won't quietly pick one. Disagreement between your own documents makes it less sure, which hands the chat to a person and names both files — which is also how you find out your paperwork needs fixing.",
  },
  {
    q: "How long does setup take?",
    a: "Upload what you already have. PDFs, Word files, Markdown and Notion pages go in as they are — no rewriting, no special format. A few hundred pages is ready to search in under a minute.",
  },
  {
    q: "Can I see what it did afterwards?",
    a: "Every conversation keeps the full story: which parts of your documents it read, what it looked up and how long that took, how sure it was at each step, and which version of its instructions was running at the time.",
  },
];

export function Faq() {
  return (
    <div className="grid gap-x-12 gap-y-px border-t border-line md:grid-cols-2">
      {FAQS.map((f) => (
        <details key={f.q} className="group border-b border-line py-5">
          <summary className="flex cursor-pointer list-none items-start gap-4 text-[16px] font-medium text-paper marker:hidden">
            <span className="flex-1">{f.q}</span>
            <span
              aria-hidden="true"
              className="relative mt-1.5 size-3 shrink-0 transition-transform duration-300 group-open:rotate-45"
            >
              <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
              <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
            </span>
          </summary>
          <p className="mt-3 max-w-[58ch] pr-8 text-[14px] leading-[1.75] text-muted">
            {f.a}
          </p>
        </details>
      ))}
    </div>
  );
}
