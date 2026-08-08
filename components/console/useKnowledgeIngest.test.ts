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
