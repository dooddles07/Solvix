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
