# Demo Hardening — Design

**Date:** 2026-08-08
**Status:** Approved
**Source:** Full-project audit (see finding list below), user chose "fix high/med findings now" including test setup and file splits.

## Context

Solvix is a Next.js 15 demo (product site + admin dashboard) running entirely on seeded data (`lib/seed/`), with one real network-facing route: `POST /api/chat`, which optionally proxies a live model via Groq when `GROQ_API_KEY` is set. A full-project audit (code quality, security, config hygiene, docs-accuracy, a11y, test coverage) surfaced 7 findings. This spec covers fixing the 2 high, 3 medium, and 2 low findings. No new persistence layer, no schema, no external services — pure hardening of the existing demo.

## Audit findings addressed

| # | Severity | Finding | Location |
|---|---|---|---|
| 1 | High | No rate limiting on `/api/chat` | `app/api/chat/route.ts` |
| 2 | High | ESLint not configured — `next lint` hits interactive prompt, unusable in CI | repo root (missing `eslint.config.mjs`) |
| 3 | Medium | Zero test setup — no runner, no test files | repo-wide |
| 4 | Medium | Unvalidated model-controlled tool args spread into results | `lib/chat/tool-runtime.ts` |
| 5 | Medium | Oversized/mixed-responsibility files | `RagPipeline.tsx`, `Knowledge.tsx`, `Inbox.tsx`, `Charts.tsx` |
| 6 | Low | Dead redundant block scoping | `lib/chat/provider.ts`, `lib/chat/live-stream.ts` |
| 7 | Low | `.next/types` picked up by `tsconfig.json` include glob | `tsconfig.json` |

Not in scope: real backend/persistence (separate future spec — see [DATABASE.md](../../DATABASE.md)).

## Design

### 1. Rate limiting (`app/api/chat/route.ts`)

In-memory sliding-window limiter, keyed by client IP (`x-forwarded-for` / `x-real-ip` header, falling back to a shared bucket if absent). Implemented as a small module (`lib/chat/rate-limit.ts`) — a `Map<string, number[]>` of request timestamps per key, pruned on each check. No external store: the repo has no database or Redis, and introducing one solely for rate limiting would be new infrastructure unjustified by current scope.

Trade-off accepted: limiter state resets on cold start and doesn't coordinate across serverless instances. This is a cost/abuse guardrail for a demo, not a security boundary — acceptable.

Limit: reject with `429` once a key exceeds N requests per window (exact N tuned during implementation, informed by the existing 2000-char message cap and scripted-stream artificial delay).

### 2. ESLint config

Add `eslint.config.mjs` at repo root (flat config format, matching the already-installed ESLint 9 / `eslint-config-next` devDeps) extending `next/core-web-vitals` and `next/typescript`. Removes the interactive setup prompt; `npm run lint` becomes deterministic and CI-safe.

### 3. Tool-runtime argument validation (`lib/chat/tool-runtime.ts`)

`runTool` currently spreads `JSON.parse(call.function.arguments)` (model-controlled, unbounded) directly into fixture results. Add a plain TypeScript type guard per known tool name (no new validation library — Zod would be the first real dependency added solely for this, not justified at current scope) that checks required fields/types before use. Malformed calls return a typed error result instead of silently spreading `unknown` data.

### 4. Split oversized files

Pure extraction, no behavior change, verified via existing manual QA (`npm run build` + visual check, since no tests cover these yet):

- `components/landing/RagPipeline.tsx` (353L) → extract step/stage config data to `RagPipeline.data.ts`; component keeps orchestration + render.
- `components/console/Knowledge.tsx` (305L) → extract ingest-animation state machine to a `useKnowledgeIngest` hook; component keeps render.
- `components/console/Inbox.tsx` (258L) → extract conversation-list filtering/sorting logic to a helper module; component keeps render.
- `components/console/Charts.tsx` (236L) → extract per-chart-type SVG path/scale math to `chart-math.ts`; components keep render only.

Each split is one component/file → one clear responsibility (data/logic vs presentation), matching the rest of the codebase's existing `lib/` vs `components/` separation.

### 5. Test setup

**Runner: Vitest + React Testing Library**, chosen over Jest — native ESM/TS support matches this stack (Next 15, React 19) without extra transform config Jest would need. Add `vitest.config.ts`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` as devDeps. Script: `"test": "vitest run"`.

Initial coverage (establishing the harness + covering new/critical logic, not chasing full coverage):
- `lib/chat/events.ts` + stream producers (`scripted-stream.ts` at minimum) — pure logic, no DOM, highest value.
- New `lib/chat/rate-limit.ts` (finding #1) — window/reset/reject behavior.
- New tool-arg validation in `tool-runtime.ts` (finding #4) — valid/invalid/missing-field cases.

Component-level tests for the split files (#5) are not required by this pass — the split itself is behavior-preserving and verified by build + manual check; adding component tests is a natural follow-up once the harness exists, not blocking this spec.

### 6. Trivial cleanup

- Remove the redundant wrapping block in `provider.ts` and `live-stream.ts`'s `produce()` bodies — no functional change.
- Add `"exclude": [".next"]` (or scope `include` more precisely) in `tsconfig.json` so generated `.next/types/**` stops appearing in `tsc --noEmit` diagnostics.

## Error handling

- Rate limiter: exceeding the limit returns HTTP 429 with a plain-text/JSON body the existing chat UI can surface as a normal error state (no new UI needed — check how the client already handles a non-OK response from `/api/chat`).
- Tool arg validation: invalid args produce a typed error `tool_result` event through the existing event stream (`lib/chat/events.ts`) rather than throwing — keeps the stream contract intact.

## Testing (this spec's own verification)

- `npm run build` — must stay clean.
- `npm run lint` — must run non-interactively and pass.
- `npm run typecheck` — must stay clean (and no longer flag `.next/types`).
- `npm run test` — new Vitest suite passes.
- Manual: exercise `/api/chat` past the rate limit locally, confirm 429 + graceful UI handling; visual check on the four split components at 375/768/1024/1440 (matches existing verified breakpoints) to confirm no regression.

## Out of scope

Real backend/persistence, auth, additional test coverage beyond what's listed above, further file splits beyond the four identified, any new runtime dependency (Zod, Redis, etc.).
