"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, type SubmitEvent, useTransition } from "react";
import { Button } from "@/shared/ui/button";
import { addressOf } from "./list-address";

export function FilterFormFrame({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function apply(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    // The old list stays visible and usable until the new one is ready.
    startTransition(() => {
      router.push(addressOf(fields));
    });
  }

  return (
    // `action` is for the moment before the script has loaded. The browser then sends the
    // fields itself, and the page understands that address as well.
    <form
      action="/products"
      onSubmit={apply}
      className="mb-10 grid grid-cols-2 items-end gap-4 md:grid-cols-5"
    >
      {children}
      <Button type="submit">{isPending ? "Loading…" : "Apply"}</Button>
    </form>
  );
}
