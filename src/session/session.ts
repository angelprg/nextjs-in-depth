import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { redis } from "@/shared/redis";
import type { TokenPair } from "@/shared/shop-api/generated";
import { seal, unseal } from "./seal";

const COOKIE = "session";
// The shop API accepts the refresh tokens of one login for 30 days.
const LIFETIME_SECONDS = 30 * 24 * 60 * 60;

/** What we remember about a browser that has logged in. The browser only has a number. */
const Session = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  /** When the access token stops working, in milliseconds since 1970. */
  expiresAt: z.number(),
});
export type Session = z.infer<typeof Session>;

function toSession(tokens: TokenPair): Session {
  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresAt: Date.now() + tokens.expires_in * 1000,
  };
}

/** The key in Redis. It is a hash, so whoever reads the keys cannot use them as a cookie. */
export async function sessionKey(): Promise<string | undefined> {
  const id = (await cookies()).get(COOKIE)?.value;
  return id && keyOf(id);
}

function keyOf(id: string) {
  return `session:${createHash("sha256").update(id).digest("hex")}`;
}

export async function readSession(): Promise<Session | undefined> {
  const key = await sessionKey();
  return key ? open(await (await redis()).get(key)) : undefined;
}

function open(sealed: string | null): Session | undefined {
  const text = sealed && unseal(sealed);
  if (!text) return undefined;
  // An older version of this application may have written something else.
  return Session.safeParse(JSON.parse(text)).data;
}

/** Only for server actions and route handlers. A page cannot change cookies. */
export async function startSession(tokens: TokenPair): Promise<void> {
  // A new number for each login. Nobody can prepare one for somebody else.
  const id = randomBytes(32).toString("base64url");
  const client = await redis();
  await client.set(keyOf(id), seal(JSON.stringify(toSession(tokens))), {
    expiration: { type: "EX", value: LIFETIME_SECONDS },
  });

  (await cookies()).set(COOKIE, id, {
    // Scripts in the page cannot read it.
    httpOnly: true,
    // Other websites can link to us, but cannot send forms in the name of our customer.
    sameSite: "lax",
    // Never over a connection that others could listen to. `pnpm dev` has no HTTPS.
    secure: process.env.NODE_ENV === "production",
    maxAge: LIFETIME_SECONDS,
  });
}

/** Pages may use this as well, because it leaves the cookie alone. */
export async function updateSession(key: string, tokens: TokenPair): Promise<Session> {
  const session = toSession(tokens);
  // XX: only if it still exists. Somebody may have logged out in the meantime.
  const client = await redis();
  await client.set(key, seal(JSON.stringify(session)), {
    condition: "XX",
    expiration: "KEEPTTL",
  });
  return session;
}

/** Returns what the session was, so that the shop API can end its part. */
export async function endSession(): Promise<Session | undefined> {
  const key = await sessionKey();
  (await cookies()).delete(COOKIE);
  return key ? open(await (await redis()).getDel(key)) : undefined;
}
