import { followOrder } from "@/orders";

export async function GET(request: Request, { params }: RouteContext<"/api/orders/[id]/events">) {
  // The signal says that the browser has gone. Then our connection to the shop API ends as well.
  return followOrder((await params).id, request.signal);
}
