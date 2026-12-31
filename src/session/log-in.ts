"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clientAddress } from "@/shared/client-address";
import { requestAs } from "@/shared/shop-api/request";
import { messageFor } from "@/shared/shop-api/result";
import { ownAddress } from "./own-address";
import { startSession } from "./session";

// No rules for the password. They may have been different when the account was created.
const Login = z.object({
  email: z.string().min(1),
  password: z.string().min(1),
  next: z.string().default("/"),
});

export interface LoginState {
  email?: string;
  error?: string;
}

export async function logIn(_previous: LoginState, form: FormData): Promise<LoginState> {
  const input = Login.safeParse(Object.fromEntries(form));
  if (!input.success) return { error: "Please write your email address and your password." };

  const { email, password, next } = input.data;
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
  redirect(ownAddress(next));
}
