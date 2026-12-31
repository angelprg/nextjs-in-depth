import type { NextRequest } from "next/server";
import { keepSession } from "@/session";

/**
 * Next.js calls this before each request that fits the matcher. This is the only place where
 * the request for a page can still change cookies.
 */
export function proxy(request: NextRequest) {
  return keepSession(request);
}

export const config = {
  // Files are the same for everybody, so they do not need a session.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
