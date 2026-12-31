import "server-only";
import type { Endpoint, InputArguments, Output } from "@/shared/shop-api/endpoints";
import { requestAs, streamAs } from "@/shared/shop-api/request";
import type { Result } from "@/shared/shop-api/result";
import { freshSession } from "./fresh-session";

/** Like `request`, in the name of the logged-in user. The shop API decides what is allowed. */
export async function requestAsUser<Name extends Endpoint>(
  endpoint: Name,
  ...input: InputArguments<Name>
): Promise<Result<Output<Name>>> {
  const session = await freshSession();
  if (!session) {
    return { ok: false, problem: { kind: "not-logged-in", detail: "There is no session." } };
  }
  return requestAs({ accessToken: session.accessToken }, endpoint, ...input);
}

/** The same for an answer without an end. Returns undefined if nobody is logged in. */
export async function streamAsUser<Name extends Endpoint>(
  signal: AbortSignal,
  endpoint: Name,
  ...input: InputArguments<Name>
): Promise<Response | undefined> {
  const session = await freshSession();
  return session && streamAs({ accessToken: session.accessToken }, signal, endpoint, ...input);
}
