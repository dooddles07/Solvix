# Demo Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the 2 high / 3 medium / 1 low findings from the full-project audit (rate limiting, ESLint config, test harness, tool-arg validation, oversized-file splits, dead-code cleanup) with zero behavior change to the working demo.

**Architecture:** Nine independent, bite-sized tasks against the existing Next.js 15 App Router codebase. No new persistence layer, no new runtime dependencies except a devDependency test stack (Vitest + React Testing Library). Each task is committed separately.

**Tech Stack:** Next.js 15, React 19, TypeScript (strict), Tailwind v4, Motion. New devDeps this plan adds: `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@eslint/eslintrc`.

## Global Constraints

- No new runtime (non-dev) dependencies. Specifically: no Zod, no Redis/external store for rate limiting.
- Rate limiting is in-memory, keyed by client IP, accepting the trade-off that state resets on cold start and doesn't coordinate across serverless instances (per spec, not a security boundary — a cost/abuse guardrail).
- Test runner is Vitest + React Testing Library, not Jest (native ESM/TS fit for Next 15 / React 19 — see spec).
- File splits are pure extraction: no behavior change. Verified by `npm run build` + `npm run typecheck` + manual visual check at 375/768/1024/1440, not by new component tests (per spec, component tests for split files are a future follow-up, not required here).
- Every task ends with `npm run build`, `npm run typecheck` clean, and (once Task 1 lands) `npm run test` clean.
- Spec: `docs/superpowers/specs/2026-08-08-DEMO-HARDENING-DESIGN.md`. Audit findings addressed: #1 (rate limit), #2 (ESLint), #3 (tests), #4 (tool-runtime validation), #5 (file splits), #6 (dead block scoping). Finding #7 (`.next/types` in tsconfig include) is intentionally **not** touched — it's the standard Next.js App Router generated-types pattern (present in every `create-next-app` default `tsconfig.json`), `.next` is already gitignored, and removing it would degrade Next's typed-route checking for no real benefit. This deviates from the spec's finding #7 wording; documented here per writing-plans's file-structure lock-in step.
- Two of the four planned splits deviate from the spec's exact extraction description because the spec was written before the files were opened in detail. Deviations and why are called out in Tasks 8 and 9 below.

---

### Task 1: Test harness (Vitest + React Testing Library)

**Files:**
- Modify: `package.json` (add `test` script + devDependencies via npm install)
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`
- Create: `lib/chat/events.test.ts`

**Interfaces:**
- Consumes: `encodeEvent`, `readEvents`, `type ChatEvent` from `lib/chat/events.ts` (already exist, unchanged).
- Produces: a working `npm run test` command and a `window.matchMedia` polyfill in `vitest.setup.ts` that later tasks (Task 7) rely on for components that call `useMotionSafe()` (which reads `useReducedMotion()` from `motion/react`, which reads `matchMedia`). The polyfill resolves `(prefers-reduced-motion: reduce)` to `true`, so Motion-driven state in tests settles at reduced-motion (short/instant) timing rather than full animation duration.

- [ ] **Step 1: Install the test stack**

Run:
```bash
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom
```

- [ ] **Step 2: Add the test script to `package.json`**

Modify `package.json` — add `"test": "vitest run"` to `scripts`, after `"typecheck"`:

```json
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
```

- [ ] **Step 3: Create `vitest.config.ts`**

```ts
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
```

- [ ] **Step 4: Create `vitest.setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";

// jsdom has no matchMedia implementation. Motion's useReducedMotion() (used
// by components/motion/useMotionSafe.ts) reads it — without this, any test
// that renders a motion-driven component throws. Resolving
// prefers-reduced-motion to true also keeps tests fast: reduced-motion state
// machines (e.g. the Knowledge ingest flow) settle at short/instant timing
// instead of real animation duration.
if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("prefers-reduced-motion"),
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
```

- [ ] **Step 5: Write the harness-proving test**

Create `lib/chat/events.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { encodeEvent, readEvents, type ChatEvent } from "./events";

describe("encodeEvent", () => {
  it("encodes an event as one JSON line terminated by a newline", () => {
    const event: ChatEvent = { type: "status", text: "Selecting tools" };
    const bytes = encodeEvent(event);
    const text = new TextDecoder().decode(bytes);
    expect(text).toBe(`${JSON.stringify(event)}\n`);
  });
});

describe("readEvents", () => {
  it("yields each event from a single-chunk NDJSON stream", async () => {
    const events: ChatEvent[] = [
      { type: "status", text: "Checking who's asking" },
      { type: "confidence", value: 0.94 },
      { type: "done", agent: "Customer Support", totalMs: 120, source: "scripted" },
    ];
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const e of events) controller.enqueue(encodeEvent(e));
        controller.close();
      },
    });

    const received: ChatEvent[] = [];
    for await (const e of readEvents(body)) received.push(e);

    expect(received).toEqual(events);
  });

  it("splits events delivered across multiple stream chunks", async () => {
    const first: ChatEvent = { type: "status", text: "Working" };
    const second: ChatEvent = { type: "confidence", value: 0.8 };
    const line1 = new TextDecoder().decode(encodeEvent(first));
    const line2 = new TextDecoder().decode(encodeEvent(second));
    const encoder = new TextEncoder();

    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        // Split mid-line to prove the buffer logic reassembles partial chunks.
        const combined = line1 + line2;
        const mid = Math.floor(combined.length / 2);
        controller.enqueue(encoder.encode(combined.slice(0, mid)));
        controller.enqueue(encoder.encode(combined.slice(mid)));
        controller.close();
      },
    });

    const received: ChatEvent[] = [];
    for await (const e of readEvents(body)) received.push(e);

    expect(received).toEqual([first, second]);
  });

  it("skips malformed lines instead of throwing", async () => {
    const good: ChatEvent = { type: "status", text: "ok" };
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode("not json\n"));
        controller.enqueue(encodeEvent(good));
        controller.close();
      },
    });

    const received: ChatEvent[] = [];
    for await (const e of readEvents(body)) received.push(e);

    expect(received).toEqual([good]);
  });
});
```

- [ ] **Step 6: Run the suite, verify it passes**

Run: `npm run test`
Expected: PASS — 4 tests, `lib/chat/events.test.ts`. This proves the harness (config, jsdom env, alias resolution) is wired correctly end-to-end.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json vitest.config.ts vitest.setup.ts lib/chat/events.test.ts
git commit -m "test: add Vitest + React Testing Library harness"
```

---

### Task 2: Rate limiting on `/api/chat`

**Files:**
- Create: `lib/chat/rate-limit.ts`
- Create: `lib/chat/rate-limit.test.ts`
- Modify: `app/api/chat/route.ts`

**Interfaces:**
- Consumes: nothing new (uses the standard `Request` type already used in `route.ts`).
- Produces: `checkRateLimit(key: string, now?: number): boolean`, `clientKey(req: Request): string`, `_resetRateLimitState(): void` (test-only) — used by `route.ts` and by this task's own test.

- [ ] **Step 1: Write the failing test**

Create `lib/chat/rate-limit.test.ts`:

```ts
import { beforeEach, describe, expect, it } from "vitest";
import { _resetRateLimitState, checkRateLimit, clientKey } from "./rate-limit";

describe("checkRateLimit", () => {
  beforeEach(() => {
    _resetRateLimitState();
  });

  it("allows requests under the limit", () => {
    for (let i = 0; i < 20; i++) {
      expect(checkRateLimit("ip:1")).toBe(true);
    }
  });

  it("rejects the request that exceeds the limit", () => {
    for (let i = 0; i < 20; i++) checkRateLimit("ip:2");
    expect(checkRateLimit("ip:2")).toBe(false);
  });

  it("tracks separate keys independently", () => {
    for (let i = 0; i < 20; i++) checkRateLimit("ip:3");
    expect(checkRateLimit("ip:3")).toBe(false);
    expect(checkRateLimit("ip:4")).toBe(true);
  });

  it("allows requests again once the window has passed", () => {
    const t0 = 1_000_000;
    for (let i = 0; i < 20; i++) checkRateLimit("ip:5", t0);
    expect(checkRateLimit("ip:5", t0)).toBe(false);
    expect(checkRateLimit("ip:5", t0 + 60_001)).toBe(true);
  });
});

describe("clientKey", () => {
  it("reads the first address from x-forwarded-for", () => {
    const req = new Request("http://localhost/api/chat", {
      headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" },
    });
    expect(clientKey(req)).toBe("203.0.113.9");
  });

  it("falls back to x-real-ip when x-forwarded-for is absent", () => {
    const req = new Request("http://localhost/api/chat", {
      headers: { "x-real-ip": "203.0.113.9" },
    });
    expect(clientKey(req)).toBe("203.0.113.9");
  });

  it("falls back to a shared key when no IP header is present", () => {
    const req = new Request("http://localhost/api/chat");
    expect(clientKey(req)).toBe("unknown");
  });
});
```

- [ ] **Step 2: Run the test, verify it fails**

Run: `npm run test -- rate-limit`
Expected: FAIL — `Cannot find module './rate-limit'` (file doesn't exist yet).

- [ ] **Step 3: Implement the rate limiter**

Create `lib/chat/rate-limit.ts`:

```ts
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;

const hits = new Map<string, number[]>();

/**
 * In-memory sliding-window limiter. No external store — this repo has no
 * database, and the state resetting on a serverless cold start or not
 * coordinating across instances is an accepted trade-off for a demo-scale
 * cost/abuse guardrail, not a security boundary.
 */
export function checkRateLimit(key: string, now = Date.now()): boolean {
  const windowStart = now - WINDOW_MS;
  const timestamps = (hits.get(key) ?? []).filter((t) => t > windowStart);

  if (timestamps.length >= MAX_REQUESTS) {
    hits.set(key, timestamps);
    return false;
  }

  timestamps.push(now);
  hits.set(key, timestamps);
  return true;
}

export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** Test-only: clears all rate-limit state between test cases. */
export function _resetRateLimitState() {
  hits.clear();
}
```

- [ ] **Step 4: Run the test, verify it passes**

Run: `npm run test -- rate-limit`
Expected: PASS — 7 tests.

- [ ] **Step 5: Wire the limiter into the route**

Modify `app/api/chat/route.ts`:

```ts
import { chatStream } from "@/lib/chat/provider";
import { hasLiveProvider } from "@/lib/chat/live-stream";
import { checkRateLimit, clientKey } from "@/lib/chat/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!checkRateLimit(clientKey(req))) {
    return new Response("too many requests", { status: 429 });
  }

  let message = "";
  try {
    const body = (await req.json()) as { message?: unknown };
    message = typeof body.message === "string" ? body.message.slice(0, 2000) : "";
  } catch {
    return new Response("bad request", { status: 400 });
  }

  if (!message.trim()) return new Response("empty message", { status: 400 });

  return new Response(chatStream(message, req.signal), {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Solvix-Provider": hasLiveProvider() ? "live" : "scripted",
    },
  });
}
```

No client change needed: `components/chat/useChatStream.ts:88` already does
`if (!res.ok || !res.body) throw new Error(\`stream failed (${res.status})\`)`,
so a 429 surfaces through the existing error path.

- [ ] **Step 6: Manual verification**

Run `npm run dev`, then from another terminal:
```bash
for i in $(seq 1 25); do curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:3000/api/chat -H "Content-Type: application/json" -d '{"message":"hi"}'; done
```
Expected: first 20 lines `200`, remaining lines `429`.

- [ ] **Step 7: Commit**

```bash
git add lib/chat/rate-limit.ts lib/chat/rate-limit.test.ts app/api/chat/route.ts
git commit -m "feat: rate limit /api/chat by client IP"
```

---

### Task 3: ESLint flat config

**Files:**
- Create: `eslint.config.mjs`
- Modify: `package.json` (add devDependency via npm install)

**Interfaces:** None — configuration only, no runtime code.

- [ ] **Step 1: Install the flat-config compat package**

Run:
```bash
npm install -D @eslint/eslintrc
```

- [ ] **Step 2: Create `eslint.config.mjs`**

```js
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [...compat.extends("next/core-web-vitals", "next/typescript")];

export default eslintConfig;
```

- [ ] **Step 3: Run lint, verify it's non-interactive and reports status**

Run: `npm run lint`
Expected: exits with a pass/fail result printed to stdout — no interactive "How would you like to configure ESLint?" prompt. If it reports real violations, fix them (the audit found none outside generated `.next/types`, so none are expected).

- [ ] **Step 4: Commit**

```bash
git add eslint.config.mjs package.json package-lock.json
git commit -m "chore: add ESLint flat config so npm run lint is non-interactive"
```

---

### Task 4: Validate model-controlled tool arguments

**Files:**
- Modify: `lib/chat/tool-runtime.ts`
- Create: `lib/chat/tool-runtime.test.ts`

**Interfaces:**
- Consumes: `TOOLS`, `TOOL_BY_ID` from `lib/seed/tools.ts` (unchanged).
- Produces: `runTool(name: string, args: Record<string, unknown>): Record<string, unknown> | { error: string }` — signature unchanged, so `lib/chat/live-stream.ts:79` (`runTool(call.function.name, args)`) needs no change.

- [ ] **Step 1: Write the failing test**

Create `lib/chat/tool-runtime.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { TOOL_BY_ID } from "@/lib/seed/tools";
import { runTool } from "./tool-runtime";

describe("runTool", () => {
  it("returns an error for an unknown tool", () => {
    expect(runTool("not_a_tool", {})).toEqual({ error: "unknown tool: not_a_tool" });
  });

  it("uses a valid string arg", () => {
    const result = runTool("get_order", { order_id: "LA-99999" }) as { order_id: string };
    expect(result.order_id).toBe("LA-99999");
  });

  it("falls back to the sample value when the arg is missing", () => {
    const result = runTool("get_order", {}) as { order_id: string };
    expect(result.order_id).toBe("LA-48127");
  });

  it("falls back to the sample value when the arg is the wrong type", () => {
    const result = runTool("get_order", { order_id: 12345 }) as { order_id: string };
    expect(result.order_id).toBe("LA-48127");
  });

  it("validates numeric args and falls back on wrong type", () => {
    const good = runTool("generate_quote", { sku: "X-1", qty: 7 }) as { qty: number };
    expect(good.qty).toBe(7);

    const bad = runTool("generate_quote", { sku: "X-1", qty: "7" }) as { qty: number };
    expect(bad.qty).toBe(40);
  });

  it("returns the unmodified sample result for tools with no arg substitution", () => {
    const result = runTool("send_email", { to: "x@example.com" });
    expect(result).toEqual(TOOL_BY_ID.send_email.sampleResult);
  });
});
```

- [ ] **Step 2: Run the test, verify it fails**

Run: `npm run test -- tool-runtime`
Expected: FAIL on the "wrong type" cases — current code uses `args.order_id ?? "LA-48127"`, which only catches `null`/`undefined`, so `runTool("get_order", { order_id: 12345 })` currently returns `order_id: 12345` (a number) instead of falling back.

- [ ] **Step 3: Add type guards and use them in `runTool`**

Modify `lib/chat/tool-runtime.ts` — add two guards and replace the six `??` substitutions in the `switch` with type-checked ones:

```ts
import { TOOL_BY_ID, TOOLS } from "@/lib/seed/tools";

function str(v: unknown): v is string {
  return typeof v === "string";
}

function num(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

/**
 * Demo tool backends. Solvix has no real commerce system attached, so every
 * tool resolves against the seeded fixtures. The call, the arguments and the
 * latency are real; the data behind them is fixture data.
 *
 * `args` comes from `JSON.parse(call.function.arguments)` on the live path —
 * model-controlled and unvalidated — so each substituted field is type-checked
 * before use rather than trusted via `??`, which only rejects null/undefined.
 */
export function runTool(name: string, args: Record<string, unknown>) {
  const spec = TOOL_BY_ID[name];
  if (!spec) return { error: `unknown tool: ${name}` };

  switch (name) {
    case "get_order":
      return { ...spec.sampleResult, order_id: str(args.order_id) ? args.order_id : "LA-48127" };
    case "search_crm":
      return { ...spec.sampleResult, query: str(args.query) ? args.query : "" };
    case "check_invoice":
      return {
        ...spec.sampleResult,
        invoice_id: str(args.invoice_id) ? args.invoice_id : "INV-77310",
      };
    case "generate_quote":
      return {
        ...spec.sampleResult,
        sku: str(args.sku) ? args.sku : "LMN-ARC-BLK",
        qty: num(args.qty) ? args.qty : 40,
      };
    case "create_ticket":
      return {
        ...spec.sampleResult,
        subject: str(args.subject) ? args.subject : "Support request",
      };
    case "search_docs":
      return { ...spec.sampleResult, query: str(args.query) ? args.query : "" };
    default:
      return spec.sampleResult;
  }
}
```

(`OPENAI_TOOLS` and `SYSTEM_PROMPT` below `runTool` in the file are unchanged — only the import line and `runTool` itself change.)

- [ ] **Step 4: Run the test, verify it passes**

Run: `npm run test -- tool-runtime`
Expected: PASS — 6 tests.

- [ ] **Step 5: Commit**

```bash
git add lib/chat/tool-runtime.ts lib/chat/tool-runtime.test.ts
git commit -m "fix: type-check model-controlled tool args before use"
```

---

### Task 5: Remove dead block scoping in stream producers

**Files:**
- Modify: `lib/chat/provider.ts`
- Modify: `lib/chat/live-stream.ts`

**Interfaces:** None — behavior-preserving, no signature changes.

- [ ] **Step 1: Dedent `provider.ts`'s `produce()`**

Modify `lib/chat/provider.ts` — replace the `produce` function body (it currently opens an extra, purposeless `{` right after the function signature):

```ts
  async function produce(controller: ReadableStreamDefaultController<Uint8Array>) {
    let committed = false;

    try {
      await pump(liveStream(message, signal), controller, (text) => {
        if (text.includes('"type":"token"')) committed = true;
      });
      controller.close();
    } catch (err) {
      if (committed) {
        const e: ChatEvent = {
          type: "error",
          message: err instanceof Error ? err.message : "provider failed mid-stream",
        };
        controller.enqueue(encodeEvent(e));
        controller.close();
        return;
      }

      // Nothing user-visible has shipped yet — quietly serve the script.
      try {
        await pump(scriptedStream(message, signal), controller);
      } finally {
        controller.close();
      }
    }
  }
```

- [ ] **Step 2: Dedent `live-stream.ts`'s `produce()`**

Modify `lib/chat/live-stream.ts` — same fix, same redundant-block pattern:

```ts
  async function produce(controller: ReadableStreamDefaultController<Uint8Array>) {
    const emit = (e: ChatEvent) => controller.enqueue(encodeEvent(e));
    const openai = client();

    const messages: ChatCompletionMessageParam[] = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: message },
    ];

    try {
      emit({ type: "status", text: "Selecting tools" });

      const plan = await openai.chat.completions.create(
        {
          model,
          messages,
          tools: OPENAI_TOOLS,
          tool_choice: "auto",
          temperature: 0.3,
        },
        { signal },
      );

      const choice = plan.choices[0]?.message;
      const calls = choice?.tool_calls ?? [];

      if (choice) messages.push(choice);

      for (const call of calls) {
        if (call.type !== "function") continue;
        let args: Record<string, unknown> = {};
        try {
          args = JSON.parse(call.function.arguments || "{}");
        } catch {
          args = {};
        }

        emit({ type: "tool_call", id: call.id, tool: call.function.name, args });

        const t0 = Date.now();
        const result = runTool(call.function.name, args);
        const ms = Date.now() - t0;

        emit({ type: "tool_result", id: call.id, tool: call.function.name, result, ms });

        messages.push({
          role: "tool",
          tool_call_id: call.id,
          content: JSON.stringify(result),
        });
      }

      emit({ type: "status", text: "Composing reply" });

      const stream = await openai.chat.completions.create(
        { model, messages, temperature: 0.4, stream: true },
        { signal },
      );

      let pending = "";
      let full = "";

      for await (const part of stream) {
        if (signal?.aborted) break;
        const delta = part.choices[0]?.delta?.content ?? "";
        if (!delta) continue;

        full += delta;
        pending += delta;

        // Hold back the tail so a partial confidence marker never streams out.
        if (pending.length > HOLDBACK) {
          const flush = pending.slice(0, pending.length - HOLDBACK);
          pending = pending.slice(pending.length - HOLDBACK);
          emit({ type: "token", text: flush });
        }
      }

      const match = full.match(CONFIDENCE_RE);
      const confidence = match ? Math.min(1, Math.max(0, parseFloat(match[1]))) : 0.75;

      const tail = pending.replace(CONFIDENCE_RE, "").trimEnd();
      if (tail) emit({ type: "token", text: tail });

      emit({ type: "confidence", value: confidence });

      if (confidence < 0.6) {
        emit({
          type: "escalate",
          reason: `Model confidence ${confidence.toFixed(2)} below 0.60`,
          queue: "Tier 2",
        });
      }

      emit({
        type: "done",
        agent: "Customer Support",
        totalMs: Date.now() - started,
        source: "live",
      });
    } catch (err) {
      controller.error(err);
      return;
    }

    controller.close();
  }
```

- [ ] **Step 3: Verify no behavior change**

Run: `npm run typecheck && npm run test && npm run build`
Expected: all clean. Then `npm run dev` and send one chat message through `/` — confirm it still streams token-by-token (scripted path; live path only exercisable with `GROQ_API_KEY` set).

- [ ] **Step 4: Commit**

```bash
git add lib/chat/provider.ts lib/chat/live-stream.ts
git commit -m "refactor: remove dead block scoping in stream producers"
```

---

### Task 6: Split `RagPipeline.tsx`

**Files:**
- Create: `components/landing/RagPipelineStages.tsx`
- Modify: `components/landing/RagPipeline.tsx`

**Interfaces:**
- Produces: `StageView({ stage: number }): JSX.Element`, exported from `RagPipelineStages.tsx`.
- Consumes (in `RagPipeline.tsx`): imports `StageView` from `./RagPipelineStages`.

`StageView` (lines 119–353 of the original file) and the `POINTS` constant it uses are a fully self-contained concern — per-stage demo content — with no dependency on anything else in the file (not `STAGES`, not `cn`, not `Container`). The scroll-driven orchestration (`useScroll`, the stage rail, the sticky container) is the other, separate concern. This is the actual 353-line breakdown; it supersedes the spec's "extract config data to `RagPipeline.data.ts`" description, written before the file was opened — the data (`POINTS`) is trivial, the real size driver is `StageView`'s rendering logic.

- [ ] **Step 1: Create `components/landing/RagPipelineStages.tsx`**

```tsx
"use client";

import { motion } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { seededRandom } from "@/lib/utils";

/** Deterministic 2-D projection of the corpus so SSR and client agree. */
const POINTS = Array.from({ length: 88 }, (_, i) => ({
  x: 8 + seededRandom(i + 1) * 84,
  y: 10 + seededRandom(i + 101) * 80,
  hit: [12, 31, 47, 63].includes(i),
}));

export function StageView({ stage }: { stage: number }) {
  const { t, d } = useMotionSafe();

  const fade = (i: number) => ({
    initial: { opacity: 0, y: d(10) },
    animate: { opacity: 1, y: 0 },
    transition: t({ duration: 0.4, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }),
  });

  if (stage === 0) {
    const docs = [
      ["Returns-Policy-2026.pdf", "PDF", "412 KB"],
      ["Warranty-Terms.docx", "DOCX", "96 KB"],
      ["support-faq.md", "MD", "34 KB"],
      ["Playbooks / Tier 2", "NOTION", "288 KB"],
    ];
    return (
      <div>
        <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
          Upload whatever you already have. PDFs, Word files, Markdown and
          Notion pages go in exactly as they are — no tidying up first.
        </p>
        <ul className="mt-6 grid gap-px bg-line sm:grid-cols-2">
          {docs.map(([name, fmt, size], i) => (
            <motion.li
              key={name}
              {...fade(i)}
              className="flex items-center justify-between gap-4 bg-ink-900 px-4 py-3.5"
            >
              <span className="truncate text-[14px] text-paper">{name}</span>
              <span className="label-mono shrink-0">
                {fmt} · {size}
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
    );
  }

  if (stage === 1) {
    const chunks = [
      "Items may be returned within 30 days of delivery, including items whose packaging has been opened…",
      "…opened, provided all accessories and the original case are present. Refunds are issued to the…",
      "…the original payment method within 5 working days of the item being scanned at our warehouse.",
      "Faulty items are covered separately under the warranty terms and are not subject to this window.",
    ];
    return (
      <div>
        <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
          Long documents get cut into short passages, split at the headings.
          Each piece overlaps the next a little, so a sentence that straddles
          the join doesn&apos;t get lost.
        </p>
        <div className="mt-6 space-y-px bg-line">
          {chunks.map((c, i) => (
            <motion.div key={i} {...fade(i)} className="bg-ink-900 p-4">
              <div className="flex items-center gap-3">
                <span className="label-mono text-brand-300">piece {i + 1}</span>
                <span className="label-mono">~380 words</span>
                {i > 0 && <span className="label-mono text-muted-dim">overlaps the last</span>}
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">{c}</p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 2) {
    return (
      <div>
        <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
          Every piece gets turned into a list of numbers that captures what it
          means. Pieces about the same thing end up with similar numbers — which
          is how it finds the right passage even when the customer uses
          completely different words. This runs on your own server and costs
          nothing.
        </p>
        <div className="mt-6 space-y-px bg-line">
          {[0, 1, 2].map((i) => (
            <motion.div key={i} {...fade(i)} className="bg-ink-900 p-4">
              <span className="label-mono text-brand-300">piece {i + 1} →</span>
              <p className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-muted">
                [
                {Array.from({ length: 12 }, (_, k) =>
                  (seededRandom(i * 40 + k) * 2 - 1).toFixed(4),
                ).join(", ")}
                , … 372 more ]
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 3 || stage === 4) {
    const retrieving = stage === 4;
    return (
      <div className="grid h-full gap-6 lg:grid-cols-[1fr_20rem]">
        <div>
          <p className="max-w-[46ch] text-[14px] leading-relaxed text-muted">
            {retrieving
              ? "The customer's question gets placed on the same map. The four closest passages are pulled out — everything else is left behind and never reaches the AI."
              : "Every passage from your documents, laid out so that related ones sit near each other. Things about returns end up in one area, shipping in another."}
          </p>
          <svg viewBox="0 0 100 100" className="mt-5 aspect-square w-full max-w-[24rem]">
            <rect width="100" height="100" fill="none" stroke="var(--color-line)" strokeWidth="0.3" />
            {POINTS.map((p, i) => (
              <motion.circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={retrieving && p.hit ? 1.5 : 0.8}
                fill={retrieving && p.hit ? "var(--color-brand-300)" : "var(--color-line)"}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: retrieving && !p.hit ? 0.35 : 1, scale: 1 }}
                transition={t({ duration: 0.5, delay: (i % 20) * 0.012 })}
              />
            ))}
            {retrieving && (
              <>
                <motion.circle
                  cx="47"
                  cy="44"
                  r="2"
                  fill="var(--color-paper)"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={t({ duration: 0.4, ease: [0.16, 1, 0.3, 1] })}
                />
                {POINTS.filter((p) => p.hit).map((p, i) => (
                  <motion.line
                    key={i}
                    x1="47"
                    y1="44"
                    x2={p.x}
                    y2={p.y}
                    stroke="var(--color-brand-600)"
                    strokeWidth="0.35"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={t({ duration: 0.5, delay: 0.15 + i * 0.08 })}
                  />
                ))}
              </>
            )}
          </svg>
        </div>

        {retrieving && (
          <div className="border border-line self-start">
            <div className="border-b border-line px-4 py-2.5">
              <span className="label-mono text-brand-300">best 4 matches</span>
            </div>
            <ul className="divide-y divide-line-soft">
              {[
                ["Returns-Policy-2026.pdf p.2", "0.891"],
                ["Returns-Policy-2026.pdf p.3", "0.844"],
                ["Warranty-Terms.docx p.1", "0.702"],
                ["support-faq.md", "0.667"],
              ].map(([doc, score], i) => (
                <motion.li
                  key={doc}
                  {...fade(i)}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <span className="truncate text-[12px] text-paper">{doc}</span>
                  <span className="font-mono text-[11px] text-brand-300">{score}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  if (stage === 5) {
    return (
      <div>
        <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
          Now the AI gets handed a small packet: your four passages, whatever it
          looked up, and the customer&apos;s question. That&apos;s all it sees —
          it has nothing else to go on.
        </p>
        <div className="mt-6 border border-line">
          <div className="border-b border-line px-4 py-2.5">
            <span className="label-mono">what the AI is given</span>
          </div>
          <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-[1.8] text-muted">
            {`Rules      only use what's below · say so if unsure

From your  Returns-Policy-2026.pdf p.2
documents  Returns-Policy-2026.pdf p.3
           Warranty-Terms.docx p.1  ← doesn't agree

Looked up  invoice INV-77310 · $249.00 paid
           refundable · 11 days left

Customer   "Can I return it? I opened the box."`}
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="max-w-[52ch] text-[14px] leading-relaxed text-muted">
        Every sentence traces back to something in your documents. And when two
        of your own documents disagree, it has to say so — not quietly pick
        whichever one suits.
      </p>
      <motion.div {...fade(0)} className="mt-6 border border-brand-600/40 bg-ink-900 p-5">
        <p className="text-[15px] leading-[1.75] text-paper">
          I have to stop short of an answer here. Two of our own documents
          disagree: the 2026 returns policy says opened items are returnable for
          30 days, the warranty terms say 14. Your invoice is 19 days old, which
          lands between them. I&apos;m handing this to a human with both sources
          attached.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line-soft pt-4">
          <span className="label-mono">
            how sure it is <span className="text-warn">52%</span>
          </span>
          <span className="label-mono">your cut-off 60%</span>
          <span className="label-mono text-brand-300">→ passed to the billing team</span>
        </div>
      </motion.div>
    </div>
  );
}
```

- [ ] **Step 2: Trim `components/landing/RagPipeline.tsx`**

Modify `components/landing/RagPipeline.tsx` — remove the `POINTS` constant and the entire `StageView` function (everything from `function StageView` to the file's closing `}`), remove the now-unused `seededRandom` import, remove `AnimatePresence`'s... (keep `AnimatePresence` — it's still used by the main component), and import `StageView`:

```tsx
"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { Container } from "@/components/ui/Section";
import { cn } from "@/lib/utils";
import { StageView } from "./RagPipelineStages";

const STAGES = [
  { id: "documents", label: "Documents", detail: "your files, as they are" },
  { id: "chunking", label: "Chunking", detail: "cut into readable pieces" },
  { id: "embedding", label: "Embedding", detail: "sorted by meaning" },
  { id: "vectordb", label: "Vector database", detail: "the searchable library" },
  { id: "retriever", label: "Retriever", detail: "finds the 4 best pieces" },
  { id: "llm", label: "LLM", detail: "reads only those pieces" },
  { id: "answer", label: "Answer", detail: "with its sources" },
] as const;

export function RagPipeline() {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const { reduced, t, d } = useMotionSafe();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(STAGES.length - 1, Math.floor(p * STAGES.length));
    setStage((cur) => (cur === next ? cur : next));
  });

  return (
    <section id="retrieval" className="border-t border-line">
      {/* Reduced motion gets the whole pipeline as a static list — no pinning. */}
      <div ref={ref} className={reduced ? "" : "h-[560vh]"}>
        <div className={cn(reduced ? "py-20" : "sticky top-0 h-screen overflow-hidden py-16 sm:py-20")}>
          <Container className="flex h-full flex-col">
            <div className="flex items-baseline gap-4 sm:gap-6">
              <span className="label-mono shrink-0 text-brand-300">03</span>
              <span className="label-mono">How it finds an answer</span>
              <span className="h-px flex-1 bg-line" />
              <span className="label-mono hidden shrink-0 tabular-nums sm:block">
                {String(stage + 1).padStart(2, "0")} / {STAGES.length}
              </span>
            </div>

            <h2 className="mt-6 max-w-[24ch] text-[length:var(--text-title)] font-semibold leading-[1.05] tracking-[-0.03em]">
              Nothing is answered from memory.
            </h2>

            {/* Stage rail */}
            <ol className="mt-8 flex gap-px overflow-x-auto border-y border-line py-3">
              {STAGES.map((s, i) => (
                <li key={s.id} className="flex min-w-fit items-center gap-3 pr-3">
                  <button
                    type="button"
                    onClick={() => setStage(i)}
                    className={cn(
                      "label-mono whitespace-nowrap transition-colors duration-300",
                      i === stage ? "text-brand-300" : i < stage ? "text-paper" : "",
                    )}
                  >
                    {s.label}
                  </button>
                  {i < STAGES.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "h-px w-6 transition-colors duration-300",
                        i < stage ? "bg-brand-600" : "bg-line",
                      )}
                    />
                  )}
                </li>
              ))}
            </ol>

            <div className="mt-6 flex items-center gap-4">
              <span className="text-[15px] text-paper">{STAGES[stage].label}</span>
              <span className="label-mono">{STAGES[stage].detail}</span>
            </div>

            <div className="relative mt-6 min-h-0 flex-1 border border-line bg-ink-900/50">
              <AnimatePresence mode="wait">
                <motion.div
                  key={STAGES[stage].id}
                  initial={{ opacity: 0, y: d(14) }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: d(-14) }}
                  transition={t({ duration: 0.35, ease: [0.16, 1, 0.3, 1] })}
                  className="absolute inset-0 overflow-auto p-5 sm:p-7"
                >
                  <StageView stage={stage} />
                </motion.div>
              </AnimatePresence>
            </div>

            {!reduced && (
              <p className="mt-4 label-mono shrink-0">
                keep scrolling to follow the steps
              </p>
            )}
          </Container>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Verify no behavior change**

Run: `npm run typecheck && npm run build`
Expected: clean. Then `npm run dev`, open `/`, scroll through the "How it finds an answer" section — confirm all 7 stages render identically to before, at 375/768/1024/1440.

- [ ] **Step 4: Commit**

```bash
git add components/landing/RagPipeline.tsx components/landing/RagPipelineStages.tsx
git commit -m "refactor: split RagPipeline stage content into its own file"
```

---

### Task 7: Split `Knowledge.tsx` — extract the ingest state machine

**Files:**
- Create: `components/console/useKnowledgeIngest.ts`
- Create: `components/console/useKnowledgeIngest.test.ts`
- Modify: `components/console/Knowledge.tsx`

**Interfaces:**
- Produces: `useKnowledgeIngest(): { docs: KbDoc[]; dragging: boolean; setDragging: (v: boolean) => void; job: { name: string; sizeKb: number; stage: number } | null; ingest: (file: File) => Promise<void>; onDrop: (e: DragEvent) => void; needsAttention: number }`.
- Consumes (in `Knowledge.tsx`): imports `useKnowledgeIngest` from `./useKnowledgeIngest`; still imports `FORMAT_LABEL`, `INGEST_STAGES`, `type DocFormat`, `type KbDoc` from `@/lib/seed/documents` directly (unchanged) since those are used by rendering, not state.

This matches the spec's description directly: the `ingest` callback, `job`/`dragging` state, and `needsAttention` derivation are the ingest-animation state machine; the component keeps rendering only.

- [ ] **Step 1: Write the failing test**

Create `components/console/useKnowledgeIngest.test.ts`:

```ts
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useKnowledgeIngest } from "./useKnowledgeIngest";

function fakeFile(name: string, kb: number) {
  return new File([new Uint8Array(kb * 1024)], name);
}

describe("useKnowledgeIngest", () => {
  it("starts with the seeded documents and their attention count", () => {
    const { result } = renderHook(() => useKnowledgeIngest());
    expect(result.current.docs).toHaveLength(8);
    expect(result.current.needsAttention).toBe(3);
    expect(result.current.job).toBeNull();
  });

  it("walks the ingest stages then prepends the new document", async () => {
    const { result } = renderHook(() => useKnowledgeIngest());

    await act(async () => {
      await result.current.ingest(fakeFile("New-Policy.md", 20));
    });

    expect(result.current.job).toBeNull();
    expect(result.current.docs).toHaveLength(9);
    expect(result.current.docs[0].name).toBe("New-Policy.md");
    expect(result.current.docs[0].format).toBe("md");
  });

  it("detects format from the file extension", async () => {
    const { result } = renderHook(() => useKnowledgeIngest());

    await act(async () => {
      await result.current.ingest(fakeFile("Contract.pdf", 5));
    });

    expect(result.current.docs[0].format).toBe("pdf");
  });

  it("marks a new document as indexed with a size-derived chunk count", async () => {
    const { result } = renderHook(() => useKnowledgeIngest());

    await act(async () => {
      await result.current.ingest(fakeFile("Big-Manual.pdf", 220));
    });

    const doc = result.current.docs[0];
    expect(doc.status).toBe("indexed");
    expect(doc.sizeKb).toBe(220);
    expect(doc.chunks).toBe(20);
  });
});
```

- [ ] **Step 2: Run the test, verify it fails**

Run: `npm run test -- useKnowledgeIngest`
Expected: FAIL — `Cannot find module './useKnowledgeIngest'`.

- [ ] **Step 3: Implement the hook**

Create `components/console/useKnowledgeIngest.ts`:

```ts
"use client";

import { useCallback, useState, type DragEvent } from "react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { DOCUMENTS, INGEST_STAGES, type DocFormat, type KbDoc } from "@/lib/seed/documents";

function detectFormat(name: string): DocFormat {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (ext === "docx" || ext === "doc") return "docx";
  if (ext === "md" || ext === "markdown" || ext === "mdx") return "md";
  return "notion";
}

/**
 * Drives the drag/drop + file-picker ingest flow. Reads the real file's name,
 * size and type in the browser, then walks the ingest stages. Nothing is
 * uploaded anywhere — this build has no server to upload to, and the row it
 * adds is marked as a sample.
 */
export function useKnowledgeIngest() {
  const [docs, setDocs] = useState<KbDoc[]>(DOCUMENTS);
  const [dragging, setDragging] = useState(false);
  const [job, setJob] = useState<{ name: string; sizeKb: number; stage: number } | null>(null);
  const { reduced } = useMotionSafe();

  const ingest = useCallback(
    async (file: File) => {
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      setJob({ name: file.name, sizeKb, stage: 0 });

      const step = reduced ? 120 : 850;
      for (let i = 0; i < INGEST_STAGES.length; i++) {
        setJob((j) => (j ? { ...j, stage: i } : j));
        await new Promise((r) => setTimeout(r, step));
      }

      const chunks = Math.max(3, Math.round(sizeKb / 11));
      setDocs((prev) => [
        {
          id: `d_${Date.now()}`,
          name: file.name,
          format: detectFormat(file.name),
          sizeKb,
          chunks,
          tokens: chunks * 380,
          indexedMinutesAgo: 0,
          hitRate7d: 0,
          status: "indexed",
        },
        ...prev,
      ]);
      setJob(null);
    },
    [reduced],
  );

  const needsAttention = docs.filter(
    (doc) => doc.status === "conflict" || doc.status === "stale",
  ).length;

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void ingest(file);
  };

  return { docs, dragging, setDragging, job, ingest, onDrop, needsAttention };
}
```

- [ ] **Step 4: Run the test, verify it passes**

Run: `npm run test -- useKnowledgeIngest`
Expected: PASS — 4 tests. (This is why Task 1's `matchMedia` polyfill resolves reduced-motion to `true`: without it, `step` would be 850ms × 4 stages = 3.4s per test.)

- [ ] **Step 5: Trim `components/console/Knowledge.tsx`**

Modify `components/console/Knowledge.tsx` — remove the `ingest`/`detectFormat`/`onDrop`/`needsAttention` logic and the `docs`/`dragging`/`job` state, replace with the hook:

```tsx
"use client";

import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Check, Clock, FileText, UploadCloud } from "lucide-react";
import { MarkdownIcon, NotionIcon } from "@/components/ui/BrandIcons";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { Panel } from "@/components/ui/Section";
import { FORMAT_LABEL, INGEST_STAGES, type DocFormat, type KbDoc } from "@/lib/seed/documents";
import { cn, relTime } from "@/lib/utils";
import { useKnowledgeIngest } from "./useKnowledgeIngest";

const STATUS_COPY: Record<KbDoc["status"], string> = {
  indexed: "Ready",
  indexing: "Working on it",
  stale: "Needs a refresh",
  conflict: "Clashes with another file",
};

function iconFor(format: DocFormat) {
  if (format === "md") return MarkdownIcon;
  if (format === "notion") return NotionIcon;
  return FileText;
}

export function Knowledge() {
  const { docs, dragging, setDragging, job, ingest, onDrop, needsAttention } =
    useKnowledgeIngest();
  const inputRef = useRef<HTMLInputElement>(null);
  const { t, d } = useMotionSafe();

  return (
    <div className="space-y-5">
      <Panel
        live={dragging}
        className={cn("transition-colors duration-200", dragging && "bg-ink-900")}
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className="p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <UploadCloud
                className={cn(
                  "mt-0.5 size-5 shrink-0 transition-colors duration-200",
                  dragging ? "text-brand-300" : "text-muted-dim",
                )}
              />
              <div>
                <p className="text-[15px] text-paper">
                  Drop a file here, or pick one
                </p>
                <p className="mt-1.5 max-w-[52ch] text-[13px] leading-relaxed text-muted">
                  PDFs, Word files, Markdown and Notion exports. It gets read,
                  cut into passages and made searchable — usually in seconds.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={!!job}
              className="border border-line px-4 py-2.5 text-[13.5px] text-paper transition-colors duration-200 hover:border-brand-600 disabled:opacity-40"
            >
              Choose a file
            </button>

            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.doc,.md,.markdown,.mdx,.txt,.html"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void ingest(file);
                e.target.value = "";
              }}
            />
          </div>

          <AnimatePresence>
            {job && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={t({ duration: 0.35, ease: [0.16, 1, 0.3, 1] })}
                className="overflow-hidden"
              >
                <div className="mt-7 border-t border-line pt-6">
                  <div className="flex items-center justify-between gap-4">
                    <span className="truncate text-[13.5px] text-paper">{job.name}</span>
                    <span className="label-mono shrink-0">{job.sizeKb} KB</span>
                  </div>

                  <ol className="mt-5 grid gap-px bg-line sm:grid-cols-4">
                    {INGEST_STAGES.map((stage, i) => {
                      const done = i < job.stage;
                      const now = i === job.stage;
                      return (
                        <li key={stage.id} className="bg-ink-900 p-4">
                          <div className="flex items-center gap-2">
                            {done ? (
                              <Check className="size-3.5 text-good" />
                            ) : now ? (
                              <span className="size-1.5 rounded-full bg-brand-300 animate-live-pulse" />
                            ) : (
                              <span className="size-1.5 rounded-full bg-ink-600" />
                            )}
                            <span
                              className={cn(
                                "label-mono",
                                done ? "text-good" : now ? "text-brand-300" : "",
                              )}
                            >
                              {stage.label}
                            </span>
                          </div>
                          <p className="mt-2 text-[12px] leading-relaxed text-muted">
                            {stage.detail}
                          </p>
                          {now && (
                            <motion.div
                              className="mt-3 h-px origin-left bg-brand-600"
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={t({ duration: 0.85, ease: "linear" })}
                            />
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Panel>

      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
          <h2 className="text-[15px] text-paper">Your documents</h2>
          <div className="flex items-center gap-4">
            <span className="label-mono">{docs.length} files</span>
            {needsAttention > 0 && (
              <span className="label-mono text-warn">
                {needsAttention} need{needsAttention === 1 ? "s" : ""} attention
              </span>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-line">
                <th className="label-mono px-5 py-2.5 text-left font-normal">File</th>
                <th className="label-mono px-5 py-2.5 text-left font-normal">Type</th>
                <th className="label-mono px-5 py-2.5 text-right font-normal">Passages</th>
                <th className="label-mono px-5 py-2.5 text-right font-normal">Used</th>
                <th className="label-mono px-5 py-2.5 text-right font-normal">Updated</th>
                <th className="label-mono px-5 py-2.5 text-left font-normal">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              <AnimatePresence initial={false}>
                {docs.map((doc) => {
                  const Icon = iconFor(doc.format);
                  return (
                    <motion.tr
                      key={doc.id}
                      initial={{ opacity: 0, y: d(-8) }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={t({ duration: 0.4, ease: [0.16, 1, 0.3, 1] })}
                      className="hover:bg-ink-900/60"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <Icon className="size-3.5 shrink-0 text-muted-dim" />
                          <span className="truncate text-[13.5px] text-paper">{doc.name}</span>
                        </div>
                        {doc.note && (
                          <p className="mt-1 pl-6 text-[12px] text-warn">{doc.note}</p>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span className="label-mono">{FORMAT_LABEL[doc.format]}</span>
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-[12px] tabular-nums text-muted">
                        {doc.chunks}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-[12px] tabular-nums text-muted">
                        {doc.hitRate7d === 0 ? "—" : `${(doc.hitRate7d * 100).toFixed(0)}%`}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-[12px] tabular-nums text-muted">
                        {relTime(doc.indexedMinutesAgo)}
                      </td>
                      <td className="px-5 py-3">
                        <StatusPill status={doc.status} />
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        <p className="border-t border-line px-5 py-3.5 text-[12.5px] leading-relaxed text-muted">
          &ldquo;Used&rdquo; is how often a file actually helped answer something this
          week. A file at 0% is either wrong, out of date, or nobody asks about it.
        </p>
      </Panel>
    </div>
  );
}

function StatusPill({ status }: { status: KbDoc["status"] }) {
  const tone =
    status === "indexed"
      ? "border-good/40 text-good"
      : status === "conflict"
        ? "border-alert/40 text-alert"
        : status === "stale"
          ? "border-warn/40 text-warn"
          : "border-brand-600/40 text-brand-300";

  const Icon = status === "indexed" ? Check : status === "stale" ? Clock : AlertTriangle;

  return (
    <span className={cn("label-mono inline-flex items-center gap-1.5 border px-2 py-1", tone)}>
      <Icon className="size-3" />
      {STATUS_COPY[status]}
    </span>
  );
}
```

- [ ] **Step 6: Verify no behavior change**

Run: `npm run typecheck && npm run test && npm run build`
Expected: clean. Then `npm run dev`, open `/app/knowledge`, drop/pick a file — confirm the same 4-stage progress animation and the new row appears at 375/768/1024/1440.

- [ ] **Step 7: Commit**

```bash
git add components/console/Knowledge.tsx components/console/useKnowledgeIngest.ts components/console/useKnowledgeIngest.test.ts
git commit -m "refactor: extract Knowledge ingest state into useKnowledgeIngest"
```

---

### Task 8: Split `Inbox.tsx` — extract the context sidebar

**Files:**
- Create: `components/console/InboxContext.tsx`
- Modify: `components/console/Inbox.tsx`

**Interfaces:**
- Produces: `InboxContext({ conversation: Conversation }): JSX.Element`, exported from `InboxContext.tsx` (`Conversation` from `@/lib/seed/conversations`).
- Consumes (in `Inbox.tsx`): imports `InboxContext` from `./InboxContext`.

**Deviation from spec:** the spec described this split as "extract conversation-list filtering/sorting logic to a helper module" — that logic doesn't exist in this file (it lives in the separate `ConversationList.tsx`, which this plan doesn't touch). The actual 258-line breakdown in `Inbox.tsx` is: the main conversation thread + composer (the component's core job) plus a fully self-contained right-hand context sidebar (`ContextBlock`, `Row`, and four blocks of customer/order/subscription/refund data) bolted on at the bottom. That sidebar is the real extraction candidate — same underlying goal (separate a self-contained presentational unit from the main component), different mechanism than the spec assumed before the file was read.

- [ ] **Step 1: Create `components/console/InboxContext.tsx`**

```tsx
"use client";

import { CHANNEL_LABEL, type Conversation } from "@/lib/seed/conversations";

export function InboxContext({ conversation }: { conversation: Conversation }) {
  return (
    <aside className="shrink-0 border-t border-line xl:h-full xl:w-72 xl:overflow-y-auto xl:border-l xl:border-t-0">
      <ContextBlock title="Customer">
        <Row k="name" v={conversation.customer.name} />
        <Row k="reached us on" v={CHANNEL_LABEL[conversation.channel]} />
        <Row k="contact" v={conversation.customer.handle} />
        <Row k="plan" v={conversation.customer.tier} />
        <Row k="spent so far" v={`$${conversation.customer.ltv.toFixed(2)}`} />
      </ContextBlock>

      <ContextBlock title="Orders">
        {conversation.context.orders.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-muted-dim">No orders yet</p>
        ) : (
          conversation.context.orders.map((o) => (
            <Row key={o.id} k={o.id} v={`${o.status} · ${o.total}`} />
          ))
        )}
      </ContextBlock>

      <ContextBlock title="Subscription">
        {conversation.context.subscription ? (
          <>
            <Row k="plan" v={conversation.context.subscription.plan} />
            <Row k="status" v={conversation.context.subscription.status} />
            <Row k="renews" v={conversation.context.subscription.renews} />
          </>
        ) : (
          <p className="px-4 py-3 text-[13px] text-muted-dim">Not subscribed</p>
        )}
      </ContextBlock>

      <ContextBlock title="Refunds">
        {conversation.context.refunds.length === 0 ? (
          <p className="px-4 py-3 text-[13px] text-muted-dim">Nothing outstanding</p>
        ) : (
          conversation.context.refunds.map((r) => (
            <Row key={r.id} k={r.id} v={`${r.status} · ${r.amount}`} />
          ))
        )}
      </ContextBlock>
    </aside>
  );
}

function ContextBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-line">
      <h2 className="label-mono px-4 py-2.5">{title}</h2>
      <div className="divide-y divide-line-soft border-t border-line-soft">{children}</div>
    </section>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 px-4 py-2.5">
      <span className="label-mono shrink-0">{k}</span>
      <span className="truncate text-right text-[13px] text-paper">{v}</span>
    </div>
  );
}
```

- [ ] **Step 2: Trim `components/console/Inbox.tsx`**

Modify `components/console/Inbox.tsx` — remove `ContextBlock`, `Row`, and the `<aside>` JSX block, replace with `<InboxContext conversation={conversation} />`, and import it:

```tsx
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { ArrowUp, Hand, Sparkles, Square } from "lucide-react";
import { ChatThread } from "@/components/chat/ChatThread";
import { useChatStream } from "@/components/chat/useChatStream";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { CONVERSATIONS, CHANNEL_LABEL } from "@/lib/seed/conversations";
import { cn } from "@/lib/utils";
import { ConversationList } from "./ConversationList";
import { InboxContext } from "./InboxContext";
import { SeedMessages } from "./SeedMessages";

type HumanReply = { id: string; text: string };

export function Inbox() {
  const [activeId, setActiveId] = useState(CONVERSATIONS[0].id);
  const [takenOver, setTakenOver] = useState(false);
  const [humanReplies, setHumanReplies] = useState<HumanReply[]>([]);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { t, d } = useMotionSafe();

  const { items, status, running, send, stop, reset } = useChatStream();
  const conversation = CONVERSATIONS.find((c) => c.id === activeId)!;

  // Switching conversations must not carry the previous thread's live state.
  useEffect(() => {
    reset();
    setTakenOver(false);
    setHumanReplies([]);
    setDraft("");
  }, [activeId, reset]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [humanReplies]);

  const takeOver = () => {
    stop();
    setTakenOver(true);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft("");

    if (takenOver) {
      setHumanReplies((prev) => [...prev, { id: Math.random().toString(36).slice(2), text }]);
    } else {
      void send(text);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
      <div className="shrink-0 border-b border-line xl:h-full xl:w-80 xl:overflow-y-auto xl:border-b-0 xl:border-r">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
          <span className="label-mono">6 conversations</span>
          <span className="label-mono text-warn">1 waiting</span>
        </div>
        <ConversationList activeId={activeId} onSelect={setActiveId} />
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="truncate text-[14.5px] text-paper">{conversation.subject}</p>
            <p className="label-mono mt-1">
              {conversation.customer.name} · {CHANNEL_LABEL[conversation.channel]} ·{" "}
              {conversation.customer.tier}
            </p>
          </div>

          {takenOver ? (
            <motion.span
              initial={{ opacity: 0, y: d(-6) }}
              animate={{ opacity: 1, y: 0 }}
              transition={t({ duration: 0.3 })}
              className="label-mono flex items-center gap-2 border border-good/40 px-2.5 py-1.5 text-good"
            >
              <Hand className="size-3" />
              you&apos;re replying now
            </motion.span>
          ) : (
            <button
              type="button"
              onClick={takeOver}
              className="label-mono flex items-center gap-2 border border-line px-2.5 py-1.5 transition-colors duration-200 hover:border-good hover:text-good"
            >
              <Hand className="size-3" />
              take over
            </button>
          )}
        </div>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          <SeedMessages messages={conversation.messages} />

          {items.length > 0 && (
            <div className="mt-3 border-t border-line-soft pt-3">
              <ChatThread items={items} status={status} autoScroll={!takenOver} />
            </div>
          )}

          {humanReplies.map((r) => (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: d(8) }}
              animate={{ opacity: 1, y: 0 }}
              transition={t({ duration: 0.3, ease: [0.16, 1, 0.3, 1] })}
              className="mt-3"
            >
              <div className="flex items-center gap-2">
                <span className="grid size-4 place-items-center rounded-full bg-good/20">
                  <span className="size-1.5 rounded-full bg-good" />
                </span>
                <span className="label-mono text-good">you · sent</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-[1.75] text-paper">
                {r.text}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="border-t border-line p-3 sm:p-4">
          {running && !takenOver && (
            <div className="mb-2.5 flex items-center justify-between gap-3 border border-brand-600/40 bg-ink-900 px-3 py-2">
              <span className="label-mono text-brand-300">the AI is typing a reply</span>
              <button
                type="button"
                onClick={takeOver}
                className="label-mono text-paper underline underline-offset-2 hover:text-good"
              >
                cut in and reply yourself
              </button>
            </div>
          )}

          <form onSubmit={submit} className="flex items-center gap-2">
            <label htmlFor="inbox-composer" className="sr-only">
              {takenOver ? "Write your reply" : "Send a message as the customer"}
            </label>
            <span
              className={cn(
                "grid size-9 shrink-0 place-items-center border",
                takenOver ? "border-good/40 text-good" : "border-line text-brand-300",
              )}
              title={takenOver ? "Replying as you" : "Sending as the customer"}
            >
              {takenOver ? <Hand className="size-3.5" /> : <Sparkles className="size-3.5" />}
            </span>

            <input
              id="inbox-composer"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                takenOver
                  ? "Type your reply to the customer…"
                  : "Type as the customer and let the AI answer…"
              }
              className="min-w-0 flex-1 border border-line bg-ink-700 px-3.5 py-2.5 text-[14px] text-paper placeholder:text-muted-dim focus:border-brand-600 focus:outline-none"
            />

            {running ? (
              <button
                type="button"
                onClick={stop}
                aria-label="Stop the AI"
                className="grid size-10 shrink-0 place-items-center border border-line text-muted transition-colors duration-200 hover:border-alert hover:text-alert"
              >
                <Square className="size-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label="Send"
                className={cn(
                  "grid size-10 shrink-0 place-items-center transition-colors duration-200",
                  draft.trim()
                    ? "bg-paper text-ink-950 hover:bg-brand-300"
                    : "border border-line text-muted-dim",
                )}
              >
                <ArrowUp className="size-4" />
              </button>
            )}
          </form>
        </div>
      </div>

      <InboxContext conversation={conversation} />
    </div>
  );
}
```

- [ ] **Step 3: Verify no behavior change**

Run: `npm run typecheck && npm run build`
Expected: clean. Then `npm run dev`, open `/app/inbox`, confirm the right-hand Customer/Orders/Subscription/Refunds panel still renders per-conversation at 375/768/1024/1440 (collapses above the composer below `xl`, sidebar at `xl` and up — unchanged from before).

- [ ] **Step 4: Commit**

```bash
git add components/console/Inbox.tsx components/console/InboxContext.tsx
git commit -m "refactor: extract Inbox context sidebar into InboxContext"
```

---

### Task 9: Split `Charts.tsx` into one file per chart

**Files:**
- Create: `components/console/charts/bar-variants.ts`
- Create: `components/console/charts/VolumeChart.tsx`
- Create: `components/console/charts/Sparkline.tsx`
- Create: `components/console/charts/ConfidenceHistogram.tsx`
- Modify: `components/console/Charts.tsx` (becomes a barrel re-export)

**Interfaces:**
- Produces: `BARS`, `BAR` (Motion `Variants`) from `bar-variants.ts`; `VolumeChart`, `Sparkline`, `ConfidenceHistogram` — same signatures as before, now defined in `charts/*.tsx` and re-exported from `Charts.tsx`.
- Consumes: `app/app/analytics/page.tsx:3-7` imports `{ ConfidenceHistogram, Sparkline, VolumeChart }` from `@/components/console/Charts` — **this import path is unchanged**, so that file needs no edit.

**Deviation from spec:** the spec described this split as "extract per-chart-type SVG path/scale math to `chart-math.ts`". On inspection, the per-chart math (a totals/max reduction, a polyline-points map, a bucket max) is 1–5 lines each — extracting it wouldn't meaningfully shrink the file or improve clarity. The actual content is three independent, already-single-responsibility chart components living in one file. The real fix, consistent with "each file should have one clear responsibility," is one file per component; `Charts.tsx` becomes a barrel so every existing import site is unaffected.

- [ ] **Step 1: Create `components/console/charts/bar-variants.ts`**

```ts
import type { Variants } from "motion/react";

/**
 * `whileInView` is placed on the chart container, never on the bars.
 * A bar at scaleY(0) has a zero-height box, which IntersectionObserver does not
 * report as visible — putting the trigger on the bar itself deadlocks and the
 * chart silently renders blank.
 */
export const BARS: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.03 } },
};

export const BAR: Variants = {
  hidden: { scaleY: 0, opacity: 0 },
  shown: { scaleY: 1, opacity: 1, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
};
```

- [ ] **Step 2: Create `components/console/charts/VolumeChart.tsx`**

```tsx
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { BAR, BARS } from "./bar-variants";

const SERIES = [
  { key: "web", label: "Web chat", color: "var(--color-brand-600)" },
  { key: "email", label: "Email", color: "var(--color-brand-400)" },
  { key: "whatsapp", label: "WhatsApp", color: "var(--color-brand-300)" },
  { key: "messenger", label: "Messenger", color: "var(--color-muted-dim)" },
] as const;

type Row = { day: string; web: number; email: number; whatsapp: number; messenger: number };

export function VolumeChart({ data }: { data: Row[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const { reduced } = useMotionSafe();

  const totals = data.map((d) => d.web + d.email + d.whatsapp + d.messenger);
  const max = Math.max(...totals);

  return (
    <div>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-2">
            <span className="size-2" style={{ background: s.color }} />
            <span className="label-mono">{s.label}</span>
          </span>
        ))}
      </div>

      <motion.div
        className="mt-5 flex h-52 items-end gap-1.5"
        variants={BARS}
        initial={reduced ? "shown" : "hidden"}
        whileInView="shown"
        viewport={{ once: true, amount: 0.1 }}
      >
        {data.map((row, i) => (
          <div
            key={row.day}
            className="group relative flex h-full min-w-0 flex-1 flex-col justify-end gap-px"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          >
            {SERIES.map((s) => (
              <motion.div
                key={s.key}
                variants={BAR}
                className="origin-bottom"
                style={{
                  height: `${(row[s.key] / max) * 100}%`,
                  background: s.color,
                  opacity: hover === null || hover === i ? 1 : 0.35,
                }}
              />
            ))}

            {hover === i && (
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap border border-line bg-ink-800 px-2.5 py-1.5">
                <span className="font-mono text-[11px] text-paper">
                  {totals[i].toLocaleString("en-US")}
                </span>
                <span className="label-mono ml-2">{row.day} Jul</span>
              </div>
            )}
          </div>
        ))}
      </motion.div>

      <div className="mt-2 flex gap-1.5">
        {data.map((row) => (
          <span key={row.day} className="label-mono min-w-0 flex-1 text-center">
            {row.day}
          </span>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Create `components/console/charts/Sparkline.tsx`**

```tsx
"use client";

import { motion } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";

/**
 * The polyline is drawn plainly and the card fades in — animating `pathLength`
 * on a <polyline> makes Motion emit a `1px, 1px` dash pattern, which renders
 * the line as dots.
 */
export function Sparkline({
  values,
  label,
  suffix = "",
  className,
}: {
  values: number[];
  label: string;
  suffix?: string;
  className?: string;
}) {
  const { t, d } = useMotionSafe();
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 28 - ((v - min) / span) * 24;
      return `${x},${y}`;
    })
    .join(" ");

  const first = values[0];
  const last = values[values.length - 1];
  const down = last < first;
  const stroke = down ? "var(--color-good)" : "var(--color-brand-300)";

  return (
    <motion.div
      initial={{ opacity: 0, y: d(10) }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={t({ duration: 0.5, ease: [0.16, 1, 0.3, 1] })}
      className={cn("border border-line bg-ink-900 p-4", className)}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="label-mono">{label}</span>
        <span className="font-mono text-[15px] tabular-nums text-paper">
          {last}
          {suffix}
        </span>
      </div>

      <svg
        viewBox="0 0 100 30"
        preserveAspectRatio="none"
        className="mt-3 h-12 w-full"
        aria-hidden="true"
      >
        <polyline
          points={points}
          fill="none"
          stroke={stroke}
          strokeWidth="1.25"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <p className="label-mono mt-1">
        {down ? "↓" : "↑"} from {first}
        {suffix} two weeks ago
      </p>
    </motion.div>
  );
}
```

- [ ] **Step 4: Create `components/console/charts/ConfidenceHistogram.tsx`**

```tsx
"use client";

import { motion } from "motion/react";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { cn } from "@/lib/utils";
import { BAR, BARS } from "./bar-variants";

export function ConfidenceHistogram({
  buckets,
  threshold,
}: {
  buckets: { from: number; count: number }[];
  threshold: number;
}) {
  const { reduced } = useMotionSafe();
  const max = Math.max(...buckets.map((b) => b.count));

  return (
    <div>
      <motion.div
        className="flex h-44 items-end gap-1.5"
        variants={BARS}
        initial={reduced ? "shown" : "hidden"}
        whileInView="shown"
        viewport={{ once: true, amount: 0.1 }}
      >
        {buckets.map((b) => {
          const below = b.from < threshold;
          return (
            <div key={b.from} className="group relative flex h-full flex-1 items-end">
              <motion.div
                variants={BAR}
                className={cn(
                  "w-full origin-bottom",
                  below ? "bg-warn/70" : "bg-brand-600",
                )}
                /* Floor keeps the small buckets visible rather than sub-pixel. */
                style={{ height: `max(3px, ${(b.count / max) * 100}%)` }}
              />
              <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap border border-line bg-ink-800 px-2 py-1 font-mono text-[10.5px] text-paper group-hover:block">
                {b.count.toLocaleString("en-US")} chats
              </span>
            </div>
          );
        })}
      </motion.div>

      <div className="mt-2 flex gap-1.5">
        {buckets.map((b) => (
          <span key={b.from} className="label-mono flex-1 text-center">
            {Math.round(b.from * 100)}
          </span>
        ))}
      </div>

      <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span className="label-mono flex items-center gap-2">
          <span className="size-2 bg-warn/70" />
          below your {Math.round(threshold * 100)}% cut-off — a person takes these
        </span>
        <span className="label-mono flex items-center gap-2">
          <span className="size-2 bg-brand-600" />
          answered by the AI
        </span>
      </p>
    </div>
  );
}
```

- [ ] **Step 5: Replace `components/console/Charts.tsx` with a barrel re-export**

```ts
export { VolumeChart } from "./charts/VolumeChart";
export { Sparkline } from "./charts/Sparkline";
export { ConfidenceHistogram } from "./charts/ConfidenceHistogram";
```

- [ ] **Step 6: Verify no behavior change**

Run: `npm run typecheck && npm run build`
Expected: clean, `app/app/analytics/page.tsx` needs no edit and still resolves all three imports. Then `npm run dev`, open `/app/analytics`, confirm the volume chart, sparklines and confidence histogram render and animate identically at 375/768/1024/1440.

- [ ] **Step 7: Commit**

```bash
git add components/console/Charts.tsx components/console/charts
git commit -m "refactor: split Charts.tsx into one file per chart component"
```

---

## Final verification (after all 9 tasks)

- [ ] `npm run build` — clean
- [ ] `npm run lint` — clean, non-interactive
- [ ] `npm run typecheck` — clean
- [ ] `npm run test` — all suites pass
- [ ] Manual: `/`, `/app/inbox`, `/app/analytics`, `/app/knowledge` visually unchanged at 375/768/1024/1440, zero console errors
- [ ] Manual: rate-limit curl loop from Task 2 Step 6 still returns 429 after 20 requests/minute
