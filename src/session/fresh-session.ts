import "server-only";
import { withLock } from "@/shared/redis";
import { readSettings } from "@/shared/settings";
import { request } from "@/shared/shop-api/request";
import { readSession, type Session, sessionKey, updateSession } from "./session";

/** The session, with an access token that still works for a while. */
export async function freshSession(): Promise<Session | undefined> {
  const key = await sessionKey();
  const session = await readSession();
  if (!key || !session || !isOld(session)) return session;

  // The shop API accepts a refresh token only once, and ends the session after a second time.
  return withLock(key, async () => {
    // While we were waiting, somebody else may have done the work. Only the refresh token
    // shows it: two access tokens from the same second are equal.
    const current = await readSession();
    if (current?.refreshToken !== session.refreshToken) return current;

    const result = await request("POST /auth/refresh", {
      body: { refresh_token: session.refreshToken },
    });
    return result.ok ? updateSession(key, result.data) : undefined;
  });
}

function isOld(session: Session) {
  return session.expiresAt < Date.now() + readSettings().sessionRefreshBeforeSeconds * 1000;
}
