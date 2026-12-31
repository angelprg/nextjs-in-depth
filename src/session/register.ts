// Each function that this file exports can be called by the browser, through an address that
// Next.js creates. So it has to check its input, no matter what the form allows.
"use server";

import { z } from "zod";
import { request } from "@/shared/shop-api/request";
import { messageFor } from "@/shared/shop-api/result";

const Registration = z.object({
  email: z.email({ error: "Write an address such as ana@example.com." }),
  password: z
    .string()
    .min(12, { error: "Use at least 12 characters." })
    .max(128, { error: "Use at most 128 characters." }),
});

interface Errors {
  email?: string | undefined;
  password?: string | undefined;
  form?: string | undefined;
}

/** What the form shows after an attempt. It never contains the password. */
export type RegistrationState =
  { step: "form"; email?: string; errors?: Errors } | { step: "done"; email: string };

export async function register(
  _previous: RegistrationState,
  form: FormData,
): Promise<RegistrationState> {
  const input = Registration.safeParse(Object.fromEntries(form));
  if (!input.success) {
    const { fieldErrors } = z.flattenError(input.error);
    return refuse(form, {
      email: fieldErrors.email?.[0],
      password: fieldErrors.password?.[0],
    });
  }

  const result = await request("POST /users", { body: input.data });
  if (result.ok) return { step: "done", email: result.data.email };

  const { problem } = result;
  if (problem.kind === "conflict") return refuse(form, { email: problem.detail });
  if (problem.kind === "invalid") {
    // The shop API has the last word. It may know rules that we have forgotten.
    const errorOf = (name: string) => problem.fields.find((field) => field.name === name)?.message;
    return refuse(form, { email: errorOf("email"), password: errorOf("password") });
  }
  return refuse(form, { form: messageFor(problem) });
}

function refuse(form: FormData, errors: Errors): RegistrationState {
  const email = form.get("email");
  return { step: "form", email: typeof email === "string" ? email : "", errors };
}
