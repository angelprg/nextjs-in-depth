import { z } from "zod";
import { readStock } from "@/inventory";
import type { VariantId } from "@/shared/brand";

const Id = z.uuid().transform((id) => id as VariantId);

/** For the product page, which asks again while it is open. */
export async function GET(_request: Request, { params }: RouteContext<"/api/stock/[variantId]">) {
  const id = Id.safeParse((await params).variantId);
  const available = id.success ? (await readStock([id.data])).get(id.data) : undefined;
  if (available === undefined) return new Response("There is no such variant.", { status: 404 });
  return Response.json(available);
}
