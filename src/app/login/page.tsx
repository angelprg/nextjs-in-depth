import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/session/login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Log in</h1>
      <LoginForm />
      <p className="mt-6">
        No account yet? <Link href="/register">Create one</Link>
      </p>
    </>
  );
}
