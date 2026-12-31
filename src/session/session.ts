import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import type { TokenPair } from "@/shared/shop-api/generated";
import { seal, unseal } from "./seal";

const COOKIE = "session";
// The shop API accepts a refresh token for 30 days.
const LIFETIME_SECONDS = 30 * 24 * 60 * 60;

/** What we remember about a browser that has logged in. Page scripts never get to see it. */
const Session = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
});
export type Session = z.infer<typeof Session>;

export async function readSession(): Promise<Session | undefined> {
  const cookie = (await cookies()).get(COOKIE);
  const text = cookie && unseal(cookie.value);
  if (text === undefined) return undefined;
  // An older version of this application may have written something else.
  return Session.safeParse(JSON.parse(text)).data;
}

/** Only for server actions and route handlers. A page cannot change cookies. */
export async function startSession(tokens: TokenPair): Promise<void> {
  const session: Session = {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
  };
  (await cookies()).set(COOKIE, seal(JSON.stringify(session)), {
    // Scripts in the page cannot read it.
    httpOnly: true,
    // Other websites can link to us, but cannot send forms in the name of our customer.
    sameSite: "lax",
    // Never over a connection that others could listen to. Localhost has no HTTPS.
    secure: process.env.NODE_ENV === "production",
    maxAge: LIFETIME_SECONDS,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
