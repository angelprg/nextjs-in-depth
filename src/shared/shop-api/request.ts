import "server-only";
import { setTimeout } from "node:timers/promises";
import { readSettings } from "../settings";
import type { Endpoint, InputArguments, Output } from "./endpoints";
import type { Problem as ProblemBody } from "./generated";
import { type Result, ShopApiError, toProblem } from "./result";

const TIMEOUT_MS = 5000;

/** The parts of a request, as the code below sees them: it works with every endpoint. */
interface AnyInput {
  path?: Record<string, string>;
  query?: Record<string, unknown>;
  headers?: Record<string, string | null | undefined>;
  body?: unknown;
}

/**
 * Sends a request to the shop API. The endpoint decides which input is allowed, and the
 * type of the answer. TypeScript believes that type without a check, because the contract
 * promises it.
 *
 * A refusal is part of the result. If something is broken, it throws a ShopApiError.
 */
export function request<Name extends Endpoint>(
  endpoint: Name,
  ...[input]: InputArguments<Name>
): Promise<Result<Output<Name>>> {
  return send(endpoint, input);
}

/** In whose name we ask. */
export interface Caller {
  accessToken?: string;
  /** Where the visitor is. The shop API limits logins for each address. */
  clientAddress?: string | undefined;
}

/** The same in the name of somebody. For a logged-in user, take `requestAsUser`. */
export function requestAs<Name extends Endpoint>(
  caller: Caller,
  endpoint: Name,
  ...[input]: InputArguments<Name>
): Promise<Result<Output<Name>>> {
  return send(endpoint, input, headersOf(caller));
}

/**
 * For an answer that goes on as long as somebody listens. So there is no time limit, and it
 * only ends early through `signal`. Returns the answer untouched, also a refusal.
 */
export function streamAs<Name extends Endpoint>(
  caller: Caller,
  signal: AbortSignal,
  endpoint: Name,
  ...[input]: InputArguments<Name>
): Promise<Response> {
  const [, template = "/"] = endpoint.split(" ");
  const { path, query }: AnyInput = input ?? {};
  return fetch(addressOf(template, path, query), { headers: headersOf(caller), signal });
}

const headersOf = ({ accessToken, clientAddress }: Caller): Record<string, string> => ({
  ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
  ...(clientAddress && {
    "X-Client-Address": clientAddress,
    "X-Storefront-Secret": readSettings().storefrontSecret,
  }),
});

async function send<Name extends Endpoint>(
  endpoint: Name,
  input: AnyInput | undefined,
  callerHeaders: Record<string, string> = {},
): Promise<Result<Output<Name>>> {
  const [method = "GET", template = "/"] = endpoint.split(" ");
  const { path, query, headers = {}, body } = input ?? {};
  const { shopApiDelayMs } = readSettings();
  if (shopApiDelayMs > 0) await setTimeout(shopApiDelayMs);

  const encoded = encode(endpoint, body);
  let response: Response;
  try {
    response = await fetch(addressOf(template, path, query), {
      method,
      body: encoded.body ?? null,
      headers: { ...encoded.headers, ...withoutGaps(headers), ...callerHeaders },
      // Without a limit, a shop API that hangs would make our pages hang as well.
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (cause) {
    throw new ShopApiError(`${endpoint} did not reach the shop API`, { cause });
  }

  if (response.ok) {
    // 204 means success without a body.
    const data: unknown = response.status === 204 ? undefined : await response.json();
    return { ok: true, data: data as Output<Name> };
  }

  // Something between us and the shop API may answer as well, with a page of its own.
  const isProblem = response.headers.get("Content-Type")?.startsWith("application/problem+json");
  const problem = isProblem
    ? toProblem(response.status, response.headers, (await response.json()) as ProblemBody)
    : undefined;
  if (!problem) throw new ShopApiError(`${endpoint} answered with ${String(response.status)}`);
  return { ok: false, problem };
}

interface Encoded {
  headers?: Record<string, string>;
  body?: BodyInit;
}

function encode(endpoint: Endpoint, body: unknown): Encoded {
  if (body === undefined) return {};
  // The standard OAuth2 wants a form here. Everything else is JSON.
  if (endpoint === "POST /auth/token")
    return { body: new URLSearchParams(body as Record<string, string>) };
  return { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

function withoutGaps(headers: NonNullable<AnyInput["headers"]>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(headers).flatMap(([name, value]) => (value ? [[name, value]] : [])),
  );
}

function addressOf(template: string, path: AnyInput["path"] = {}, query: AnyInput["query"] = {}) {
  // Escaping matters: a value such as `../users` must not lead to another endpoint.
  const filled = template.replaceAll(/\{(\w+)\}/g, (_, name: string) =>
    encodeURIComponent(path[name] ?? ""),
  );
  const address = new URL(filled, readSettings().shopApiUrl);

  for (const [name, value] of Object.entries(query)) {
    // A list becomes `variant_id=1&variant_id=2`. What is missing is left out.
    for (const single of Array.isArray(value) ? value : [value]) {
      if (single !== undefined && single !== null)
        address.searchParams.append(name, String(single));
    }
  }
  return address;
}
