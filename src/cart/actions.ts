"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requestAsUser } from "@/session";
import { messageFor } from "@/shared/shop-api/result";

export interface AddState {
  message?: string;
  isError?: boolean;
}

const Addition = z.object({ variantId: z.uuid(), next: z.string() });

export async function addToCart(_previous: AddState, form: FormData): Promise<AddState> {
  const input = Addition.safeParse(Object.fromEntries(form));
  if (!input.success) return { message: "Please choose a size first.", isError: true };
  const { variantId, next } = input.data;

  const result = await requestAsUser("POST /cart/items", { body: { variant_id: variantId } });
  if (!result.ok) {
    const { problem } = result;
    if (problem.kind === "not-logged-in") {
      redirect(`/login?${new URLSearchParams({ next }).toString()}`);
    }
    // The shop API allows 99 pieces, and answers 400 for more.
    const message = problem.kind === "invalid" ? problem.detail : messageFor(problem);
    return { message, isError: true };
  }

  // The number in the header is part of the page, and has to be read again.
  refresh();
  const line = result.data.lines.find((candidate) => candidate.variant_id === variantId);
  if (line && line.available < line.quantity) {
    return {
      message: `In your cart, but we only have ${String(line.available)}.`,
      isError: true,
    };
  }
  return { message: "In your cart." };
}

const Change = z.object({ variantId: z.uuid(), quantity: z.number().int().min(0) });

/** Sets the quantity of a line. With 0, the line disappears. Returns a message on failure. */
export async function changeQuantity(change: z.infer<typeof Change>): Promise<string | undefined> {
  // The type is only a promise. This function has a public address, like every action.
  const { variantId, quantity } = Change.parse(change);

  const path = { variant_id: variantId };
  const result =
    quantity === 0
      ? await requestAsUser("DELETE /cart/items/{variant_id}", { path })
      : await requestAsUser("PUT /cart/items/{variant_id}", { path, body: { quantity } });

  // Also after a failure: the page may be older than the cart.
  refresh();
  if (result.ok) return undefined;
  return result.problem.kind === "invalid" ? result.problem.detail : messageFor(result.problem);
}
