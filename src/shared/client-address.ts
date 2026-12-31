import "server-only";
import { isIP } from "node:net";
import { headers } from "next/headers";
import { readSettings } from "./settings";

/** Where the visitor of this request is, or undefined if we cannot know it for sure. */
export async function clientAddress(): Promise<string | undefined> {
  const forwarded = (await headers()).get("X-Forwarded-For");
  return addressBehind(forwarded, readSettings().trustedProxies);
}

/**
 * Each server on the way adds the address that it has seen, at the end of the list. So only
 * the last ones are from us. Everything before them came from outside, and may be invented.
 *
 * Without a server of our own in front, there is nothing to believe: Next.js fills in the
 * header if it is missing, but keeps what a visitor has sent.
 */
export function addressBehind(forwarded: string | null, trustedProxies: number) {
  if (!forwarded || trustedProxies === 0) return undefined;
  const address = forwarded.split(",").at(-trustedProxies)?.trim();
  return address && isIP(address) ? address : undefined;
}
