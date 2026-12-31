import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import type { TokenPair } from "@/shared/shop-api/generated";
import { seal, unseal } from "./seal";

export const SESSION_COOKIE = "session";

export const SESSION_COOKIE_OPTIONS = {
  // Scripts in the page cannot read it.
  httpOnly: true,
  // Other websites can link to us, but cannot send forms in the name of our customer.
  sameSite: "lax",
  // Never over a connection that others could listen to. `pnpm dev` has no HTTPS.
  secure: process.env.NODE_ENV === "production",
  // The shop API accepts a refresh token for 30 days.
  maxAge: 30 * 24 * 60 * 60,
} as const;

/** What we remember about a browser that has logged in. Page scripts never get to see it. */
const Session = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  /** When the access token stops working, in milliseconds since 1970. */
  expiresAt: z.number(),
});
export type Session = z.infer<typeof Session>;

export function toSession(tokens: TokenPair): Session {
  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + tokens.expires_in * 1000,
  };
}

export function sealSession(session: Session): string {
  return seal(JSON.stringify(session));
}

export function openSession(sealed: string | undefined): Session | undefined {
  const text = sealed && unseal(sealed);
  if (!text) return undefined;
  // An older version of this application may have written something else.
  return Session.safeParse(JSON.parse(text)).data;
}

export async function readSession(): Promise<Session | undefined> {
  return openSession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** Only for server actions and route handlers. A page cannot change cookies. */
export async function startSession(tokens: TokenPair): Promise<void> {
  const cookie = sealSession(toSession(tokens));
  (await cookies()).set(SESSION_COOKIE, cookie, SESSION_COOKIE_OPTIONS);
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
