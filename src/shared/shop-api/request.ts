import "server-only";
import { readSettings } from "../settings";
import type { Endpoint, InputArguments, Output } from "./endpoints";

/** The parts of a request, as the code below sees them: it works with every endpoint. */
interface AnyInput {
  path?: Record<string, string>;
  query?: Record<string, unknown>;
  body?: unknown;
}

/**
 * Sends a request to the shop API. The endpoint decides which input is allowed, and the
 * type of the answer. TypeScript believes that type without a check, because the contract
 * promises it.
 */
export async function request<Name extends Endpoint>(
  endpoint: Name,
  ...[input]: InputArguments<Name>
): Promise<Output<Name>> {
  const [method = "GET", template = "/"] = endpoint.split(" ");
  const { path, query, body } = (input ?? {}) as AnyInput;

  const response = await fetch(addressOf(template, path, query), {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${endpoint} answered with ${String(response.status)}`);
  }
  // 204 means success without a body.
  return (response.status === 204 ? undefined : await response.json()) as Output<Name>;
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
