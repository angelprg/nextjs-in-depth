import "server-only";
import { readSettings } from "../settings";
import type { ListCategoriesResponse, ListOrdersResponse, ListProductsResponse } from "./generated";

/** What the shop API answers to a GET request, for each address without parameters. */
interface Answers {
  "/categories": ListCategoriesResponse;
  "/orders": ListOrdersResponse;
  "/products": ListProductsResponse;
}

/**
 * Asks the shop API. The address decides the type of the answer.
 *
 * TypeScript believes this type without a check, because the contract promises it.
 */
export async function get<Path extends keyof Answers>(path: Path): Promise<Answers[Path]> {
  const response = await fetch(new URL(path, readSettings().shopApiUrl));
  if (!response.ok) {
    throw new Error(`GET ${path} answered with ${String(response.status)}`);
  }
  return (await response.json()) as Answers[Path];
}
