import type { Metadata } from "next";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { Knowledge } from "@/components/console/Knowledge";

export const metadata: Metadata = { title: "Your documents" };

export default function KnowledgePage() {
  return (
    <ConsoleShell
      title="Your documents"
      subtitle="What the AI is allowed to read when it answers a customer"
    >
      <Knowledge />
    </ConsoleShell>
  );
}
