import type { Problem as ProblemBody } from "./generated";

/** Why the shop API refused a request. `kind` decides which other fields exist. */
export type Problem =
  | { kind: "invalid"; detail: string; fields: { name: string; message: string }[] }
  | { kind: "not-logged-in" | "forbidden" | "not-found"; detail: string }
  // The request was fine, but does not fit the current state: sold out, name taken.
  | { kind: "conflict"; detail: string }
  | { kind: "too-many-requests"; detail: string; retryAfterSeconds: number };

/** Either an answer or a problem, and never both. Check `ok` first. */
export type Result<Data> = { ok: true; data: Data } | { ok: false; problem: Problem };

/** Something is broken: the shop API cannot be reached, or neither side expected this. */
export class ShopApiError extends Error {
  override name = "ShopApiError";
}

/** Returns undefined for a status that none of our pages could do anything about. */
export function toProblem(
  status: number,
  headers: Headers,
  { detail, errors = [] }: ProblemBody,
): Problem | undefined {
  switch (status) {
    case 401:
      return { kind: "not-logged-in", detail };
    case 403:
      return { kind: "forbidden", detail };
    case 404:
      return { kind: "not-found", detail };
    case 409:
      return { kind: "conflict", detail };
    case 400:
    case 422:
      return {
        kind: "invalid",
        detail,
        // `location` is a path such as ["body", "email"]. Its last part is the field.
        fields: errors.map(({ location, message }) => ({
          name: String(location.at(-1)),
          message,
        })),
      };
    case 429:
      return {
        kind: "too-many-requests",
        detail,
        retryAfterSeconds: Number(headers.get("Retry-After") ?? 60),
      };
  }
}

/**
 * For pages that cannot continue without the answer. The result is the data, and a problem
 * becomes an exception.
 */
export function dataOf<Data>(result: Result<Data>): Data {
  if (result.ok) return result.data;
  throw new ShopApiError(`${result.problem.kind}: ${result.problem.detail}`);
}

/**
 * What we tell the visitor. The details of the shop API are written for programmers.
 *
 * The switch has no `default` on purpose. If a new kind of problem is not handled here,
 * the function could end without a text, and TypeScript refuses that.
 */
export function messageFor(problem: Problem): string {
  switch (problem.kind) {
    case "invalid":
      return "Please check your input.";
    case "not-logged-in":
      return "Please log in first.";
    case "forbidden":
      return "Your account is not allowed to do this.";
    case "not-found":
      return "This does not exist, or no longer.";
    case "conflict":
      return problem.detail;
    case "too-many-requests":
      return `Too many attempts. Please wait ${String(problem.retryAfterSeconds)} seconds.`;
  }
}
