# Solvix

An AI customer support system. It answers customers on web chat, email, WhatsApp
and Messenger using your own help documents and your own order data — and hands
the conversation to a person the moment it isn't sure enough.

This repository is the product site plus a working admin dashboard, running on
seeded sample data.

## Run it

```bash
npm install && npm run dev
```

Open http://localhost:3000. Nothing else is required — no API key, no database,
no account.

## Optional: answer with a real model

The chat demo works out of the box by replaying an authored transcript. To have
a real model answer instead, add one key:

```bash
cp .env.example .env.local
```

Then put a free [Groq](https://console.groq.com/keys) key in `GROQ_API_KEY`.
Groq's free tier needs no credit card. If the key is missing, or the request is
rate-limited, Solvix falls back to the scripted transcript automatically — the
interface behaves identically either way.

## Deploy

```bash
vercel
```

No environment variables are needed for a working deployment.

## What's in here

| Route | What it is |
|---|---|
| `/` | The product site |
| `/app/inbox` | Conversations, with the AI's working shown, and human takeover |
| `/app/analytics` | Volume, how often it needed help, reply times |
| `/app/knowledge` | Your documents, and dropping a new one in |
| `/app/agents` | The five assistants and what each is allowed to do |
| `/app/prompts` | Its instructions, version history and hard rules |
| `/api/chat` | Streaming chat endpoint (real model or scripted) |

## How it's built

- **Next.js 15** (App Router) and **TypeScript**
- **Tailwind v4** — design tokens live in `app/globals.css`
- **[Motion](https://github.com/motiondivision/motion)** for all animation
- **Lucide** for interface icons; brand marks inlined from
  [Iconify](https://github.com/iconify/icon-sets)
- Charts are hand-rolled SVG — no charting library

Every animated component reads `useMotionSafe()`, so `prefers-reduced-motion`
collapses motion to instant state changes rather than removing content.

## Honest limits

There is no backend. Conversations, documents and metrics are sample data in
`lib/seed/`. Dropping a file into the documents page reads that file's real
name, size and type in your browser and runs the ingest steps for real time, but
nothing is uploaded and no embeddings are created.

The design is described in `docs/ACTIVITY-LOG.md`, including where the colours
came from and which bugs were found during verification.
