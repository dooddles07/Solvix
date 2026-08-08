# Database — Solvix

## Current state: none

There is no database. All dashboard data is static/seeded TypeScript in `lib/seed/`:

| File | Powers |
|---|---|
| `lib/seed/conversations.ts` | `/app/inbox` |
| `lib/seed/analytics.ts` | `/app/analytics` |
| `lib/seed/documents.ts` | `/app/knowledge` |
| `lib/seed/agents.ts` | `/app/agents` |
| `lib/seed/prompts.ts` | `/app/prompts` |
| `lib/seed/tools.ts` | tool-call simulation in chat |

These are imported directly — no fetch, no ORM, no persistence layer. Uploading a document in `/app/knowledge` runs a real client-side animation over the real file's name/size/type but sends nothing anywhere; the resulting table row is still seed data.

## If a real backend is built

Not yet designed — no schema, no migrations, no ORM choice made. This section is a placeholder for when that work starts. Candidate entities based on current seed shapes: conversations, messages, documents (+ embeddings), agents, prompts (+ versions), analytics events. Any real implementation must go through the Phase-Gate workflow (discovery → migration/rollback strategy → incremental execution) per global CLAUDE.md before schema changes land.

Related: [ARCHITECTURE.md](ARCHITECTURE.md) · [PRD.md](PRD.md)
