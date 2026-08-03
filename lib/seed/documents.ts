export type DocFormat = "pdf" | "docx" | "md" | "notion";

export type KbDoc = {
  id: string;
  name: string;
  format: DocFormat;
  sizeKb: number;
  chunks: number;
  tokens: number;
  indexedMinutesAgo: number;
  hitRate7d: number;
  status: "indexed" | "indexing" | "stale" | "conflict";
  note?: string;
};

export const FORMAT_LABEL: Record<DocFormat, string> = {
  pdf: "PDF",
  docx: "DOCX",
  md: "Markdown",
  notion: "Notion export",
};

export const DOCUMENTS: KbDoc[] = [
  {
    id: "d_01",
    name: "Returns-Policy-2026.pdf",
    format: "pdf",
    sizeKb: 412,
    chunks: 38,
    tokens: 14920,
    indexedMinutesAgo: 180,
    hitRate7d: 0.214,
    status: "conflict",
    note: "Return window contradicts Warranty-Terms.docx",
  },
  {
    id: "d_02",
    name: "Warranty-Terms.docx",
    format: "docx",
    sizeKb: 96,
    chunks: 12,
    tokens: 4380,
    indexedMinutesAgo: 1440,
    hitRate7d: 0.081,
    status: "conflict",
    note: "States 14-day window; policy PDF states 30",
  },
  {
    id: "d_03",
    name: "Hardware-Troubleshooting.pdf",
    format: "pdf",
    sizeKb: 1840,
    chunks: 121,
    tokens: 48200,
    indexedMinutesAgo: 60,
    hitRate7d: 0.174,
    status: "indexed",
  },
  {
    id: "d_04",
    name: "support-faq.md",
    format: "md",
    sizeKb: 34,
    chunks: 22,
    tokens: 8110,
    indexedMinutesAgo: 12,
    hitRate7d: 0.301,
    status: "indexed",
  },
  {
    id: "d_05",
    name: "Shipping-Matrix.md",
    format: "md",
    sizeKb: 18,
    chunks: 9,
    tokens: 3020,
    indexedMinutesAgo: 12,
    hitRate7d: 0.142,
    status: "indexed",
  },
  {
    id: "d_06",
    name: "Playbooks / Tier 2 escalation",
    format: "notion",
    sizeKb: 288,
    chunks: 44,
    tokens: 16740,
    indexedMinutesAgo: 2880,
    hitRate7d: 0.049,
    status: "stale",
    note: "Source page edited 3d ago, not re-indexed",
  },
  {
    id: "d_07",
    name: "Product-Spec-Arc.docx",
    format: "docx",
    sizeKb: 208,
    chunks: 27,
    tokens: 9940,
    indexedMinutesAgo: 720,
    hitRate7d: 0.118,
    status: "indexed",
  },
  {
    id: "d_08",
    name: "Care-Plus-Terms.pdf",
    format: "pdf",
    sizeKb: 156,
    chunks: 19,
    tokens: 6820,
    indexedMinutesAgo: 420,
    hitRate7d: 0.093,
    status: "indexed",
  },
];

/** Stages the ingest visualiser walks through. */
export const INGEST_STAGES = [
  { id: "parse", label: "Parse", detail: "Extract text, tables and headings" },
  { id: "chunk", label: "Chunk", detail: "512 tokens, 64 overlap, heading-aware" },
  { id: "embed", label: "Embed", detail: "bge-small-en-v1.5 · 384 dims" },
  { id: "upsert", label: "Upsert", detail: "Write vectors + metadata to the index" },
] as const;
