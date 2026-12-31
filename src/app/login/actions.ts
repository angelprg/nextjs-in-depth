"use server";

import { redirect } from "next/navigation";
import { moveVisitorCart } from "@/cart";
import { logIn, type LoginState, ownAddress } from "@/session";

export async function logInWithCart(_previous: LoginState, form: FormData): Promise<LoginState> {
  const refusal = await logIn(form);
  if (refusal) return refusal;

  try {
    await moveVisitorCart();
  } catch (error) {
    // The login itself was fine. The cookie is still there, and the cart tries again later.
    console.error("Could not move the cart of a visitor", error);
  }
  const next = form.get("next");
  redirect(ownAddress(typeof next === "string" ? next : "/"));
}
