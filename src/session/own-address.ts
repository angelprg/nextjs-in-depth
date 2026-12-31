import type { Route } from "next";

const HERE = "http://here.test";

/**
 * An address from a link can say anything. This returns it if it belongs to our website, and
 * the home page otherwise. Without this check, `/login?next=https://evil.example` would send
 * our customers to a copy of the shop, right after a login that was real.
 */
export function ownAddress(address: string): Route {
  // Lets the browser rules decide, because `//evil.example` and `/\evil.example` are also
  // addresses of other websites.
  const url = URL.parse(address, HERE);
  if (url?.origin !== HERE) return "/";
  // `/.//evil.example` is ours, but its path alone would be `//evil.example`.
  return (url.pathname.replace(/^\/+/, "/") + url.search) as Route;
}
