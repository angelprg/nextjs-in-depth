import "server-only";
import { z } from "zod";
import { clientAddress } from "@/shared/client-address";
import { requestAs } from "@/shared/shop-api/request";
import { messageFor } from "@/shared/shop-api/result";
import { startSession } from "./session";

// No rules for the password. They may have been different when the account was created.
const Login = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
});

export interface LoginState {
  email?: string;
  error?: string;
}

/**
 * Starts a session, or says what is wrong. This is not an action itself: what happens after a
 * login also concerns other modules, so a page puts it together.
 */
export async function logIn(form: FormData): Promise<LoginState | undefined> {
  const input = Login.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Please write your email address and your password." };

  const { email, password } = input.data;
  const result = await requestAs({ clientAddress: await clientAddress() }, "POST /auth/token", {
    body: { username: email, password },
  });
  if (!result.ok) {
    const { problem } = result;
    // Here, "not logged in" means that the address or the password is wrong.
    const error = problem.kind === "not-logged-in" ? problem.detail : messageFor(problem);
    return { email, error };
  }

  await startSession(result.data);
  return undefined;
}
