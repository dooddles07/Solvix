import type { Metadata } from "next";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { AgentBoard } from "@/components/console/AgentBoard";

export const metadata: Metadata = { title: "Assistants" };

export default function AgentsPage() {
  return (
    <ConsoleShell
      title="Assistants"
      subtitle="What each one is allowed to do, and how well it's doing it"
    >
      <AgentBoard />
    </ConsoleShell>
  );
}
