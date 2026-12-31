"use client";

import { useActionState } from "react";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/field";
import type { LoginState } from "./log-in";

interface Props {
  action: (previous: LoginState, form: FormData) => Promise<LoginState>;
  /** Where the visitor wanted to go. */
  next: string;
}

export function LoginForm({ action: logIn, next }: Props) {
  const [state, action, isPending] = useActionState(logIn, {});

  return (
    <form action={action} className="grid max-w-sm gap-6">
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <p role="alert" className="text-danger">
          {state.error}
        </p>
      )}
      <TextField
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        defaultValue={state.email}
        required
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}
