import type { Metadata } from "next";
import { RegistrationForm } from "@/session/registration-form";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Create an account</h1>
      <RegistrationForm />
    </>
  );
}
