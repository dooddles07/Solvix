import type { Metadata } from "next";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { Prompts } from "@/components/console/Prompts";

export const metadata: Metadata = { title: "Its instructions" };

export default function PromptsPage() {
  return (
    <ConsoleShell
      title="Its instructions"
      subtitle="Change how it talks, test a new version, roll back if it's worse"
    >
      <Prompts />
    </ConsoleShell>
  );
}
