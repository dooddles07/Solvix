# CLAUDE.md — Solvix

Project-specific instructions for Claude Code. Global user rules in `~/.claude/CLAUDE.md` still apply; this file adds project context only.

## What this repo is

Solvix — AI customer support product site + admin dashboard demo. Next.js 15 App Router, TypeScript, Tailwind v4, Motion. No real backend: all data is seeded (`lib/seed/`). Chat works with no API key via scripted transcript; optional live model via `GROQ_API_KEY`.

## Structure

- `app/` — routes. `app/app/*` = dashboard (inbox, analytics, knowledge, agents, prompts). `app/api/chat/route.ts` = streaming chat endpoint.
- `lib/chat/` — chat streaming engine (scripted + live), tool runtime, event types.
- `lib/seed/` — all sample data (conversations, analytics, agents, prompts, documents, tools).
- `components/` — `brand/`, `chat/`, `console/`, `landing/`, `motion/`, `ui/`.
- `docs/` — this folder.

## Conventions

- Design tokens live in `app/globals.css`. Don't hardcode colors — brand-600 (`#2068E0`) fails contrast under 24px; use brand-300 for small accent text.
- Every animated component reads `useMotionSafe()` for `prefers-reduced-motion`. New motion must follow this.
- Charts are hand-rolled SVG — no charting library. Keep it that way (see [ARCHITECTURE.md](ARCHITECTURE.md)).
- Brand icons inlined in `components/ui/BrandIcons.tsx` from Iconify — no runtime icon fetch, no new icon deps.
- No backend exists. Don't add fetch calls that imply persistence (uploads, embeddings) unless explicitly building the real backend.

## Before committing

Run `npm run build`, `npm run lint`, `npm run typecheck`. Verify no horizontal overflow at 375/768/1024/1440 and zero console errors on touched routes (see [testing preferences](../../.claude/CLAUDE.md) — Playwright MCP for UI checks).

## Related docs

[PRD.md](PRD.md) · [ARCHITECTURE.md](ARCHITECTURE.md) · [DESIGN.md](DESIGN.md) · [DATABASE.md](DATABASE.md) · [API.md](API.md) · [CHANGELOG.md](CHANGELOG.md) · [ACTIVITY-LOG.md](ACTIVITY-LOG.md)
