import type { Metadata } from "next";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import {
  ConfidenceHistogram,
  Sparkline,
  VolumeChart,
} from "@/components/console/Charts";
import { Ticker } from "@/components/motion/Ticker";
import { Panel } from "@/components/ui/Section";
import {
  CONFIDENCE_BUCKETS,
  DEFLECTION_14D,
  ESCALATION_THRESHOLD,
  LATENCY,
  STATS,
  TOP_INTENTS,
  VOLUME_14D,
} from "@/lib/seed/analytics";

export const metadata: Metadata = { title: "How it's doing" };

export default function AnalyticsPage() {
  return (
    <ConsoleShell
      title="How it's doing"
      subtitle="The last two weeks across every channel"
    >
      <div className="space-y-5">
        <dl className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.id} className="bg-ink-900 p-5">
              <dt className="label-mono">{s.label}</dt>
              <dd className="mt-3 flex items-baseline gap-2.5">
                <Ticker
                  value={s.value}
                  decimals={s.decimals ?? 0}
                  suffix={s.suffix ?? ""}
                  className="font-mono text-[26px] tabular-nums text-paper"
                />
                <span
                  className={`font-mono text-[11px] ${
                    s.delta >= 0 ? "text-good" : "text-brand-300"
                  }`}
                >
                  {s.delta >= 0 ? "↑" : "↓"} {Math.abs(s.delta * 100).toFixed(1)}%
                </span>
              </dd>
              <p className="label-mono mt-2">{s.note}</p>
            </div>
          ))}
        </dl>

        <Panel className="p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-[15px] text-paper">Where the messages came from</h2>
            <span className="label-mono">last 14 days</span>
          </div>
          <div className="mt-5">
            <VolumeChart data={VOLUME_14D} />
          </div>
        </Panel>

        <div className="grid gap-5 xl:grid-cols-2">
          <Panel className="p-5 sm:p-6">
            <h2 className="text-[15px] text-paper">How sure the AI was</h2>
            <p className="mt-1.5 max-w-[52ch] text-[13px] leading-relaxed text-muted">
              Every reply gets a score. Anything under your cut-off never reaches
              the customer — it goes to a person instead.
            </p>
            <div className="mt-6">
              <ConfidenceHistogram
                buckets={CONFIDENCE_BUCKETS}
                threshold={ESCALATION_THRESHOLD}
              />
            </div>
          </Panel>

          <div className="grid content-start gap-5 sm:grid-cols-2 xl:grid-cols-1">
            <Sparkline
              values={DEFLECTION_14D}
              label="Handled without a person"
              suffix="%"
            />
            <div className="grid content-start gap-5 sm:col-span-2 sm:grid-cols-2 xl:col-span-1">
              <Sparkline values={LATENCY.p50} label="Typical reply time" suffix="s" />
              <Sparkline values={LATENCY.p95} label="Slowest replies" suffix="s" />
            </div>
          </div>
        </div>

        <Panel className="p-5 sm:p-6">
          <h2 className="text-[15px] text-paper">What people ask about</h2>
          <table className="mt-5 w-full">
            <thead>
              <tr className="border-b border-line">
                <th className="label-mono pb-2.5 text-left font-normal">Topic</th>
                <th className="label-mono pb-2.5 text-right font-normal">Share</th>
                <th className="label-mono pb-2.5 text-right font-normal">
                  Sorted by AI
                </th>
                <th className="label-mono hidden pb-2.5 text-left font-normal sm:table-cell">
                  &nbsp;
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-soft">
              {TOP_INTENTS.map((row) => (
                <tr key={row.intent}>
                  <td className="py-3 text-[13.5px] text-paper">{row.intent}</td>
                  <td className="py-3 text-right font-mono text-[12px] tabular-nums text-muted">
                    {(row.share * 100).toFixed(1)}%
                  </td>
                  <td
                    className={`py-3 text-right font-mono text-[12px] tabular-nums ${
                      row.deflected < 0.5 ? "text-warn" : "text-paper"
                    }`}
                  >
                    {(row.deflected * 100).toFixed(0)}%
                  </td>
                  <td className="hidden w-[40%] py-3 pl-6 sm:table-cell">
                    <span className="block h-1 bg-ink-700">
                      <span
                        className={`block h-full ${
                          row.deflected < 0.5 ? "bg-warn" : "bg-brand-600"
                        }`}
                        style={{ width: `${row.deflected * 100}%` }}
                      />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-5 border-t border-line-soft pt-4 text-[13px] leading-relaxed text-muted">
            Billing disputes and hardware faults are the two your team still has
            to handle. That is deliberate — both involve money or a replacement,
            so a person signs them off.
          </p>
        </Panel>
      </div>
    </ConsoleShell>
  );
}
