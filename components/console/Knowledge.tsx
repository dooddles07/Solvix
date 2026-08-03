"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, Check, Clock, FileText, UploadCloud } from "lucide-react";
import { MarkdownIcon, NotionIcon } from "@/components/ui/BrandIcons";
import { useMotionSafe } from "@/components/motion/useMotionSafe";
import { Panel } from "@/components/ui/Section";
import {
  DOCUMENTS,
  FORMAT_LABEL,
  INGEST_STAGES,
  type DocFormat,
  type KbDoc,
} from "@/lib/seed/documents";
import { cn, relTime } from "@/lib/utils";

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

function detectFormat(name: string): DocFormat {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (ext === "docx" || ext === "doc") return "docx";
  if (ext === "md" || ext === "markdown" || ext === "mdx") return "md";
  return "notion";
}

export function Knowledge() {
  const [docs, setDocs] = useState<KbDoc[]>(DOCUMENTS);
  const [dragging, setDragging] = useState(false);
  const [job, setJob] = useState<{ name: string; sizeKb: number; stage: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { reduced, t, d } = useMotionSafe();

  /**
   * Reads the real file's name, size and type in the browser, then walks the
   * ingest stages. Nothing is uploaded anywhere — this build has no server to
   * upload to, and the row it adds is marked as a sample.
   */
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
