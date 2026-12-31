// The build fails if code for the browser imports this file, directly or not.
import "server-only";

import { z } from "zod";

const Environment = z.object({
  SHOP_API_URL: z.url({ protocol: /^https?$/, error: "Must be a web address" }),
  // Settings are always texts. `coerce` turns "300" into 300.
  // `openssl rand -base64 32` writes 32 random bytes as 44 characters.
  SESSION_SECRET: z.base64().length(44, { error: "Must be 32 bytes in Base64" }),
  REDIS_URL: z.url({ protocol: /^rediss?$/, error: "Must begin with redis://" }),
  SESSION_REFRESH_BEFORE_SECONDS: z.coerce.number().int().min(0).default(60),
  STOREFRONT_SECRET: z.string().min(32),
  TRUSTED_PROXIES: z.coerce.number().int().min(0).default(0),
  SHOP_API_DELAY_MS: z.coerce.number().int().min(0).default(0),
});

export interface Settings {
  shopApiUrl: string;
  /** Whoever knows it can read and write sessions. */
  sessionSecret: Buffer;
  redisUrl: string;
  /** The shop API believes our visitor addresses because of it. */
  storefrontSecret: string;
  /** How many of our own servers a request passes before it reaches this one. */
  trustedProxies: number;
  /** How long before its end an access token gets replaced. */
  sessionRefreshBeforeSeconds: number;
  /** Extra waiting time for each request, to see on a laptop what distance does. */
  shopApiDelayMs: number;
}

/** Everything that differs between a laptop and a real server. */
export function readSettings(
  environment: Record<string, string | undefined> = process.env,
): Settings {
  const result = Environment.safeParse(environment);
  if (!result.success) {
    throw new Error(`Check the settings. See .env.example.\n${z.prettifyError(result.error)}`);
  }

  return {
    shopApiUrl: result.data.SHOP_API_URL,
    sessionSecret: Buffer.from(result.data.SESSION_SECRET, "base64"),
    redisUrl: result.data.REDIS_URL,
    storefrontSecret: result.data.STOREFRONT_SECRET,
    trustedProxies: result.data.TRUSTED_PROXIES,
    sessionRefreshBeforeSeconds: result.data.SESSION_REFRESH_BEFORE_SECONDS,
    shopApiDelayMs: result.data.SHOP_API_DELAY_MS,
  };
}
