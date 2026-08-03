import { chatStream } from "@/lib/chat/provider";
import { hasLiveProvider } from "@/lib/chat/live-stream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let message = "";
  try {
    const body = (await req.json()) as { message?: unknown };
    message = typeof body.message === "string" ? body.message.slice(0, 2000) : "";
  } catch {
    return new Response("bad request", { status: 400 });
  }

  if (!message.trim()) return new Response("empty message", { status: 400 });

  return new Response(chatStream(message, req.signal), {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Solvix-Provider": hasLiveProvider() ? "live" : "scripted",
    },
  });
}
