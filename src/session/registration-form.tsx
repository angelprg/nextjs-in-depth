"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { Button } from "@/shared/ui/button";
import { TextField } from "@/shared/ui/field";
import { register } from "./register";

export function RegistrationForm() {
  const [state, action, isPending] = useActionState(register, { step: "form" });
  const form = useRef<HTMLFormElement>(null);

  // After a refusal, the visitor continues where something has to change.
  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [state]);

  if (state.step === "done") {
    return (
      <p role="status">
        Your account for {state.email} is ready. <Link href="/login">Log in</Link>
      </p>
    );
  }

  return (
    // `noValidate`: the server checks everything, and its messages belong to the fields.
    <form ref={form} action={action} noValidate className="grid max-w-sm gap-6">
      {state.errors?.form && (
        <p role="alert" className="text-danger">
          {state.errors.form}
        </p>
      )}
      <TextField
        label="Email address"
        name="email"
        type="email"
        autoComplete="email"
        // React empties a form after its action. The address comes back from the server.
        defaultValue={state.email}
        error={state.errors?.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        // Lets the browser suggest a new password, instead of filling in an old one.
        autoComplete="new-password"
        hint="At least 12 characters. A few words are better than one with symbols."
        error={state.errors?.password}
      />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Creating your account…" : "Create account"}
      </Button>
    </form>
  );
}
