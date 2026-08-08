# API — Solvix

## `POST /api/chat`

File: `app/api/chat/route.ts`. Streaming endpoint, single route in the app.

- Returns a `ReadableStream` of chat events (shape defined in `lib/chat/events.ts`).
- Source of the stream is chosen by `lib/chat/provider.ts`:
  - **Scripted** (default) — replays an authored transcript from `lib/chat/script.ts` via `scripted-stream.ts`. No API key needed. Used when `GROQ_API_KEY` is unset, the live call fails, or is rate-limited.
  - **Live** — `live-stream.ts` calls a real model through the OpenAI SDK pointed at Groq's OpenAI-compatible endpoint, using `GROQ_API_KEY`.
- Both producers emit identical event types, so the client UI cannot tell which source is active.
- Tool calls (simulated actions the assistant "takes") run through `lib/chat/tool-runtime.ts` against seed data in `lib/seed/tools.ts`.

### Auth

None. No API key required to run the demo; `GROQ_API_KEY` is optional and only unlocks live model responses (set via `.env.local`, see `.env.example`).

### No other endpoints

Every other route (`/`, `/app/inbox`, `/app/analytics`, `/app/knowledge`, `/app/agents`, `/app/prompts`) reads seed data directly at render time — no API calls.

Related: [ARCHITECTURE.md](ARCHITECTURE.md) — streaming implementation constraints.
