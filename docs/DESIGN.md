# Design — Solvix

Full design rationale and bug history: [ACTIVITY-LOG.md](ACTIVITY-LOG.md). This file is the quick-reference summary.

## Brand tokens

Sampled from supplied logo files (not invented), defined in `app/globals.css`:

| Token | Hex | Source |
|---|---|---|
| `--color-ink-900` | `#081028` | 69% of icon pixels |
| `--color-brand-600` | `#2068E0` | blue end of knot |
| `--color-brand-400` | `#2898D8` | middle of knot |
| `--color-brand-300` | `#28B8D8` | cyan end of knot |
| `--color-paper` | `#F0F0F8` | wordmark |

## Contrast rules

Measured on `--color-ink-900`: paper 16.6:1, muted 5.55:1, brand-300 8.01:1, **brand-600 3.69:1**.

Because brand-600 fails small-text contrast, it is restricted to strokes, fills, and display type ≥24px. Small accent text must use brand-300. Do not use brand-600 for body/label text.

Rejected: `#7C3AED` (AI purple) suggested by a design tool — contradicts the logo and is the generic AI-product look the brief said to avoid.

## Motion

All animation via Motion library. Every animated component reads `useMotionSafe()` so `prefers-reduced-motion` collapses motion to instant state changes without removing content — never build a component that skips this check.

Known trap: `whileInView` on an element that starts at zero height (e.g. `scaleY(0)`) never fires, since `IntersectionObserver` won't report a zero-height box as visible. Trigger `whileInView` on a non-collapsing container instead, drive inner elements via variants.

`pathLength` animation on `<polyline>` can render as a dotted/dashed artifact — prefer plain polyline + fade-in for line charts.

## Icons

Interface icons: Lucide. Brand marks (WhatsApp, Messenger, Notion, Markdown): inlined SVG in `components/ui/BrandIcons.tsx` from Iconify's simple-icons set — no runtime fetch, no extra dependency.

## Copy voice

Plain English only. Avoid: retrieval augmented generation, normalize, corpus, chunk/token counts as user-facing units, deflection, escalate, autonomy level, entitlements, latency, top-k, register, payload, adapter. RAG pipeline stage names are kept (spec requirement) but explained in plain language. Confidence always shown as a percentage, never as a raw float.

## Verified breakpoints

375 / 768 / 1024 / 1440 — no horizontal overflow on any page as of last verification.

Related: [ARCHITECTURE.md](ARCHITECTURE.md) · [ACTIVITY-LOG.md](ACTIVITY-LOG.md)
