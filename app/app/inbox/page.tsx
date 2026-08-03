import type { Metadata } from "next";
import { ConsoleShell } from "@/components/console/ConsoleShell";
import { Inbox } from "@/components/console/Inbox";

export const metadata: Metadata = { title: "Conversations" };

export default function InboxPage() {
  return (
    <ConsoleShell
      title="Conversations"
      subtitle="Every chat from all four channels, and what the AI checked before replying"
      bleed
    >
      <Inbox />
    </ConsoleShell>
  );
}
