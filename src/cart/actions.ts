"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { VariantId } from "@/shared/brand";
import { messageFor, type Problem } from "@/shared/shop-api/result";
import { cartForChange } from "./store";

export interface AddState {
  message?: string;
  isError?: boolean;
}

const Addition = z.object({
  variantId: z.uuid().transform((id) => id as VariantId),
  slug: z.string(),
});

export async function addToCart(_previous: AddState, form: FormData): Promise<AddState> {
  const input = Addition.safeParse(Object.fromEntries(form));
  if (!input.success) return { message: "Please choose a size first.", isError: true };

  const store = await cartForChange();
  const result = await store.add({ ...input.data, quantity: 1 });
  if (!result.ok) return { message: explain(result.problem), isError: true };

  // The number in the header is part of the page, and has to be read again.
  refresh();
  const line = result.data.lines.find(({ variantId }) => variantId === input.data.variantId);
  if (line && line.available < line.quantity) {
    return {
      message: `In your cart, but we only have ${String(line.available)}.`,
      isError: true,
    };
  }
  return { message: "In your cart." };
}

const Change = z.object({
  variantId: z.uuid().transform((id) => id as VariantId),
  quantity: z.number().int().min(0),
});

/** Sets the quantity of a line. With 0, the line disappears. Returns a message on failure. */
export async function changeQuantity(change: z.input<typeof Change>): Promise<string | undefined> {
  // The type is only a promise. This function has a public address, like every action.
  const { variantId, quantity } = Change.parse(change);
  const store = await cartForChange();
  const result = await store.setQuantity(variantId, quantity);

  // Also after a failure: the page may be older than the cart.
  refresh();
  return result.ok ? undefined : explain(result.problem);
}

/** Here, "invalid" only means "too many", and the shop API has a good sentence for that. */
const explain = (problem: Problem) =>
  problem.kind === "invalid" ? problem.detail : messageFor(problem);
