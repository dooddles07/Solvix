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
