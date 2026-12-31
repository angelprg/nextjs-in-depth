import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/session";
import { logInWithCart } from "./actions";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Log in</h1>
      <Suspense>
        {searchParams.then(({ next }) => (
          <LoginForm action={logInWithCart} next={typeof next === "string" ? next : "/"} />
        ))}
      </Suspense>
      <p className="mt-6">
        No account yet? <Link href="/register">Create one</Link>
      </p>
    </>
  );
}
