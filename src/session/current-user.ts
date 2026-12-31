import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { dataOf } from "@/shared/shop-api/result";
import { requestAsUser } from "./request-as-user";

export interface User {
  email: string;
  role: "customer" | "staff";
  createdAt: Date;
}

/** Asks the shop API, and at most once per request. A cookie alone proves nothing. */
export const currentUser = cache(async (): Promise<User | undefined> => {
  const result = await requestAsUser("GET /users/me");
  if (!result.ok && result.problem.kind === "not-logged-in") return undefined;

  const { email, role, created_at } = dataOf(result);
  return { email, role, createdAt: new Date(created_at) };
});

/** For everything that needs a login. `address` is where to continue after it. */
export async function requireUser(address: string): Promise<User> {
  const user = await currentUser();
  if (!user) redirect(`/login?${new URLSearchParams({ next: address }).toString()}`);
  return user;
}
