// The build fails if code for the browser imports this file, directly or not.
import "server-only";

import { z } from "zod";

const Environment = z.object({
  SHOP_API_URL: z.url({ protocol: /^https?$/, error: "Must be a web address" }),
});

export interface Settings {
  shopApiUrl: string;
}

/** Everything that differs between a laptop and a real server. */
export function readSettings(
  environment: Record<string, string | undefined> = process.env,
): Settings {
  const result = Environment.safeParse(environment);
  if (!result.success) {
    throw new Error(`Check the settings. See .env.example.\n${z.prettifyError(result.error)}`);
  }

  return { shopApiUrl: result.data.SHOP_API_URL };
}
