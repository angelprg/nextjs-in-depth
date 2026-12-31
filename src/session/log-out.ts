"use server";

import { redirect } from "next/navigation";
import { request } from "@/shared/shop-api/request";
import { endSession, readSession } from "./session";

export async function logOut(): Promise<void> {
  const session = await readSession();
  // First our side. Even if the shop API cannot be reached, this browser is logged out.
  await endSession();
  if (session) {
    try {
      // Without this, a stolen copy of the token would stay valid for up to 30 days.
      await request("POST /auth/logout", { body: { refresh_token: session.refreshToken } });
    } catch (error) {
      console.error("Could not end the session in the shop API", error);
    }
  }
  redirect("/");
}
