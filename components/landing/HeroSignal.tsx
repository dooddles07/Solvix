"use client";

import { SignalDefs, Thread, ThreadNode, braid, useDefsId } from "@/components/motion/Thread";

const CHANNELS = [
  { label: "WEB CHAT", y: 30 },
  { label: "EMAIL", y: 77 },
  { label: "WHATSAPP", y: 124 },
  { label: "MESSENGER", y: 171 },
];

const IN_X = 196;
const HUB_X = 500;
const HUB_Y = 100;
const OUT_X = 812;

/**
 * The product in one diagram: four channels braid into a single AI layer,
 * which resolves or hands off. Drawn under the hero copy rather than beside
 * it, so it reads as a footnote to the claim above it.
 */
export function HeroSignal() {
  const id = useDefsId("hero");

  return (
    <svg
      viewBox="0 0 1000 202"
      className="w-full"
      role="img"
      aria-label="Messages from web chat, email, WhatsApp and Messenger all arrive at Solvix. It answers 82.4 percent of them and passes the other 17.6 percent to a person."
    >
      <SignalDefs id={id} />

      {CHANNELS.map((c, i) => (
        <g key={c.label}>
          <text
            x={IN_X - 18}
            y={c.y + 4}
            textAnchor="end"
            className="font-mono"
            fontSize="11"
            letterSpacing="0.09em"
            fill="var(--color-muted)"
          >
            {c.label}
          </text>
          <Thread
            defsId={id}
            d={braid(IN_X, c.y, HUB_X - 26, HUB_Y, i % 2 === 0 ? 0.5 : -0.5)}
            casing={i > 0}
            active
            delay={i * 0.9}
            duration={3.4}
          />
          <ThreadNode cx={IN_X} cy={c.y} r={3.5} live={i < 3} />
        </g>
      ))}

      {/* Hub */}
      <rect
        x={HUB_X - 26}
        y={HUB_Y - 26}
        width="52"
        height="52"
        fill="var(--color-ink-950)"
        stroke="var(--color-brand-600)"
        strokeWidth="1.25"
        transform={`rotate(45 ${HUB_X} ${HUB_Y})`}
      />
      <rect
        x={HUB_X - 12}
        y={HUB_Y - 12}
        width="24"
        height="24"
        fill={`url(#${id}-edge)`}
        transform={`rotate(45 ${HUB_X} ${HUB_Y})`}
        className="animate-live-pulse"
      />
      <text
        x={HUB_X}
        y={HUB_Y + 52}
        textAnchor="middle"
        className="font-mono"
        fontSize="11"
        letterSpacing="0.09em"
        fill="var(--color-paper)"
      >
        SOLVIX
      </text>

      {/* Outbound */}
      <Thread defsId={id} d={braid(HUB_X + 26, HUB_Y, OUT_X, 62, 0.55)} casing active duration={2.8} />
      <Thread defsId={id} d={braid(HUB_X + 26, HUB_Y, OUT_X, 152, -0.55)} casing dim={0.75} />

      <ThreadNode cx={OUT_X} cy={62} r={3.5} live />
      <ThreadNode cx={OUT_X} cy={152} r={3.5} />

      <text
        x={OUT_X + 18}
        y={66}
        className="font-mono"
        fontSize="11"
        letterSpacing="0.09em"
        fill="var(--color-paper)"
      >
        SOLVED BY AI
      </text>
      <text
        x={OUT_X + 18}
        y={148}
        className="font-mono"
        fontSize="11"
        letterSpacing="0.09em"
        fill="var(--color-muted)"
      >
        SENT TO A PERSON
      </text>
      <text
        x={OUT_X + 18}
        y={164}
        className="font-mono"
        fontSize="11"
        letterSpacing="0.09em"
        fill="var(--color-muted-dim)"
      >
        17.6%
      </text>
      <text
        x={OUT_X + 18}
        y={82}
        className="font-mono"
        fontSize="11"
        letterSpacing="0.09em"
        fill="var(--color-brand-300)"
      >
        82.4%
      </text>
    </svg>
  );
}
