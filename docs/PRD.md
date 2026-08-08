# PRD — Solvix

## Problem

Support teams answer the same questions repeatedly across web chat, email, WhatsApp, Messenger. Solvix answers from a business's own help docs and order data, and hands off to a human the moment confidence drops.

## Product scope (this repo)

Marketing site + working admin dashboard demonstrating the product on seeded data. Not a production backend.

## Users

- **End customer** — chats on web/email/WhatsApp/Messenger, gets an AI answer or a human handoff.
- **Support admin** — reviews conversations, monitors analytics, manages knowledge docs, configures agents and prompts.

## Core flows

| Flow | Route(s) | Status |
|---|---|---|
| Ask a question, get streamed AI answer | `/`, `/api/chat` | Working (scripted or live via `GROQ_API_KEY`) |
| Review conversation + AI reasoning, take over | `/app/inbox` | Working (seeded data) |
| View volume, escalation rate, reply times | `/app/analytics` | Working (seeded data) |
| Upload/manage knowledge docs | `/app/knowledge` | UI + real client-side ingest animation; no real upload/embeddings |
| Configure the five assistants + permissions | `/app/agents` | Working (seeded data) |
| Edit prompts, view version history | `/app/prompts` | Working (seeded data) |

## Non-goals (current state)

- No real database, auth, or multi-tenant accounts.
- No real document ingestion/embeddings.
- No real channel integrations (WhatsApp/Messenger/email are UI concepts only).

## Success criteria

- Demo runs with zero setup (`npm install && npm run dev`), no API key required.
- Chat UI behaves identically whether scripted or backed by a real model.
- No console errors, no horizontal overflow, across core breakpoints.

## Open questions

- Real backend/persistence layer — not yet designed. See [DATABASE.md](DATABASE.md) for the placeholder shape if/when built.

Related: [ARCHITECTURE.md](ARCHITECTURE.md) · [ACTIVITY-LOG.md](ACTIVITY-LOG.md)
