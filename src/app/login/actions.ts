"use server";

import { redirect } from "next/navigation";
import { moveVisitorCart } from "@/cart";
import { logIn, type LoginState, ownAddress } from "@/session";

export async function logInWithCart(_previous: LoginState, form: FormData): Promise<LoginState> {
  const refusal = await logIn(form);
  if (refusal) return refusal;

  await moveVisitorCart();
  const next = form.get("next");
  redirect(ownAddress(typeof next === "string" ? next : "/"));
}
