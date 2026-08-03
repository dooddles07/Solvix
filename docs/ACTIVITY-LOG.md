# SOLVIX — ACTIVITY LOG

## 2026-08-03 — Initial build

Built the whole product from an empty directory: animated marketing site plus a
clickable admin dashboard, running on seeded sample data.

### Brand

Colours were sampled from the supplied logo files, not invented:

| Token | Hex | Where it came from |
|---|---|---|
| `--color-ink-900` | `#081028` | 69% of the icon's pixels |
| `--color-brand-600` | `#2068E0` | blue end of the knot |
| `--color-brand-400` | `#2898D8` | middle of the knot |
| `--color-brand-300` | `#28B8D8` | cyan end of the knot |
| `--color-paper` | `#F0F0F8` | the wordmark |

Measured contrast on `--color-ink-900`: paper 16.6:1, muted 5.55:1,
brand-300 8.01:1, brand-600 **3.69:1**.

Because brand-600 measures 3.69:1 it is restricted to strokes, fills and
display type at 24px or larger. Small accent text uses brand-300.

The `ui-ux-pro-max` skill recommended `#7C3AED` (AI purple) for this product
category. Overridden — it contradicts the logo and is the exact template look
the brief said to avoid.

### Decisions worth remembering

- **Logo assets have the navy background baked in** (no alpha channel — verified
  by decoding the PNGs). So the icon renders as a rounded tile and the wordmark
  is set in live type rather than being keyed out. Stays crisp at every size.
- **Brand icons are inlined.** WhatsApp, Messenger, Notion and Markdown glyphs
  come from Iconify's simple-icons set, pasted into `components/ui/BrandIcons.tsx`.
  No runtime icon fetch, no extra dependency, no external host at render time.
- **Charts are hand-rolled SVG.** Six small charts did not justify a charting
  library.
- **The chat demo works without any API key.** It replays an authored transcript
  through the same event stream the live model uses, so the UI cannot tell the
  difference.

### Bugs found and fixed during verification

1. **Chat stream never streamed.** The whole producer ran inside the
   `ReadableStream` `start()` callback. Because `start()` returned a pending
   promise, the runtime waited for it before flushing response headers, so the
   entire conversation arrived in one lump at the end. Fixed in
   `lib/chat/scripted-stream.ts`, `live-stream.ts` and `provider.ts` by making
   `start()` return synchronously and kicking off the producer separately.
   Verified: first event at 1.5s, tools at 1.8s, 127 tokens streamed, escalation
   at 10.3s.
2. **Confidence histogram rendered blank.** Bars animated from `scaleY(0)`,
   which gives the element a zero-height box, which IntersectionObserver never
   reports as visible — so `whileInView` never fired and the bars stayed at zero.
   A deadlock. Fixed by moving the trigger to the chart container and driving the
   bars with variants.
3. **Sparklines drew as dotted lines.** Motion's `pathLength` on a `<polyline>`
   emitted a `1px, 1px` dash pattern. Replaced with a plain polyline and a
   fade-in on the card.
4. Braid path generator produced kinked, tangled curves — replaced with a proper
   horizontal-flow cubic.
5. Channel adapter connector was hidden at desktop width and its label was
   absolutely positioned with no positioned ancestor.
6. Ticker printed `18492` instead of `18,492`, and rendered `0` before
   hydration. Now renders the real value server-side and animates from there.
7. "2 need attention" was hardcoded on the documents table; now computed.

### Copy

Rewrote the entire site in plain English after review. Removed: retrieval
augmented generation, normalize, corpus, chunk/token counts as user-facing
units, deflection, escalate, autonomy level, entitlements, latency, top-k,
register, payload, adapter. Kept the RAG pipeline stage names, since those were
specified in the brief, but explained each in plain language.

Confidence is shown as a percentage everywhere, never as `0.94`.

### Verified

- `npm run build` — clean, 10 routes.
- No horizontal overflow at 375 / 768 / 1024 / 1440 on any of the six pages.
- Zero console errors on every route.
- Chat streams correctly with no API key present.

### Not done

- No real backend. Uploading a document runs a genuine staged animation over the
  real file's name, size and type, but nothing is sent anywhere and no
  embeddings are created. The table row is sample data.
- The live model path (`GROQ_API_KEY`) is written and typechecked but has not
  been run against the real API — no key was available.
