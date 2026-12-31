import "server-only";
import { streamAsUser } from "@/session";

/** Passes the news about an order on to the browser, without reading them. */
export async function followOrder(id: string, signal: AbortSignal): Promise<Response> {
  const answer = await streamAsUser(signal, "GET /orders/{order_id}/events", {
    path: { order_id: id },
  });
  if (!answer) return new Response(null, { status: 401 });
  if (!answer.ok) return new Response(null, { status: answer.status });

  return new Response(answer.body, {
    headers: {
      "Content-Type": "text/event-stream",
      // Compressing would collect the news until there are enough of them.
      "Cache-Control": "no-cache, no-transform",
      // The same request to nginx, which some shops have in front of their servers.
      "X-Accel-Buffering": "no",
    },
  });
}
