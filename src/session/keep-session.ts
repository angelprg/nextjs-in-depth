import "server-only";
import { type NextRequest, NextResponse } from "next/server";
import { readSettings } from "@/shared/settings";
import { request } from "@/shared/shop-api/request";
import {
  openSession,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
  sealSession,
  toSession,
} from "./session";

/**
 * Replaces an access token that is about to end, before a page or an action needs it. The new
 * session goes in two directions: to the page of this request, and to the browser.
 */
export async function keepSession(incoming: NextRequest): Promise<NextResponse> {
  const session = openSession(incoming.cookies.get(SESSION_COOKIE)?.value);
  const soon = Date.now() + readSettings().sessionRefreshBeforeSeconds * 1000;
  if (!session || session.expiresAt > soon) return NextResponse.next();

  let result;
  try {
    result = await request("POST /auth/refresh", { body: { refresh_token: session.refreshToken } });
  } catch (error) {
    // The shop API may be back in a second, so this is no reason to log somebody out.
    console.error("Could not refresh a session", error);
    return NextResponse.next();
  }

  if (result.ok) {
    const cookie = sealSession(toSession(result.data));
    incoming.cookies.set(SESSION_COOKIE, cookie);
    const response = NextResponse.next({ request: incoming });
    response.cookies.set(SESSION_COOKIE, cookie, SESSION_COOKIE_OPTIONS);
    return response;
  }

  // The shop API has ended this session, or does not know it.
  incoming.cookies.delete(SESSION_COOKIE);
  const response = NextResponse.next({ request: incoming });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
