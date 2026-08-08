# Architecture — Solvix

## Stack

- **Next.js 15** (App Router), **TypeScript**, **React 19**
- **Tailwind v4** — tokens in `app/globals.css`
- **Motion** — all animation, gated by `useMotionSafe()`
- **Lucide** — interface icons; brand marks inlined (Iconify) in `components/ui/BrandIcons.tsx`
- **OpenAI SDK** pointed at Groq's OpenAI-compatible endpoint for optional live chat
- Charts: hand-rolled SVG, no charting library

## Directory map

```
app/
  page.tsx                # marketing site
  api/chat/route.ts       # streaming chat endpoint
  app/
    inbox/                # conversation review + human takeover
    analytics/             # volume, escalation, reply-time charts
    knowledge/             # document list + client-side ingest demo
    agents/                # the five assistants, permissions
    prompts/                # prompt editor + version history
lib/
  chat/
    events.ts             # shared stream event types
    provider.ts            # picks scripted vs live producer
    scripted-stream.ts     # replays authored transcript
    live-stream.ts         # streams from real model (Groq)
    tool-runtime.ts        # tool-call simulation/execution
    script.ts              # authored transcript content
  seed/                   # all sample data (single source of truth for demo state)
  utils.ts
components/
  brand/  chat/  console/  landing/  motion/  ui/
```

## Chat streaming design

`app/api/chat/route.ts` opens a `ReadableStream` and delegates to `provider.ts`, which chooses `scripted-stream.ts` (no key, or model unavailable/rate-limited) or `live-stream.ts` (`GROQ_API_KEY` set). Both emit the same event shape (`lib/chat/events.ts`) so the UI cannot distinguish source.

**Constraint learned the hard way:** the stream producer must NOT run inside the `ReadableStream.start()` callback if `start()` returns a pending promise — the runtime withholds response headers until `start()` resolves, collapsing the stream into one lump. Producer must be kicked off after `start()` returns synchronously. See [ACTIVITY-LOG.md](ACTIVITY-LOG.md) bug #1.

## State/data model (current)

No database. All dashboard data comes from `lib/seed/*.ts` modules, imported directly into server/client components. This is the seam where a real backend would attach — see [DATABASE.md](DATABASE.md).

## Rendering

Mix of server and client components per Next 15 App Router conventions; motion-heavy views are client components. Reduced-motion handled uniformly via `useMotionSafe()` rather than per-component checks.

## Deployment

Vercel, zero env vars required for a working deploy. `GROQ_API_KEY` optional, unlocks live model responses.

Related: [PRD.md](PRD.md) · [DATABASE.md](DATABASE.md) · [API.md](API.md) · [DESIGN.md](DESIGN.md)
