import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/session";

export const metadata: Metadata = { title: "Your account" };

export default function AccountPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Your account</h1>
      <Suspense fallback={<p role="status">Loading your account</p>}>
        <Details />
      </Suspense>
    </>
  );
}

const day = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "Europe/Berlin" });

async function Details() {
  // The check stands where the data is read. Whoever uses this component gets it as well.
  const user = await requireUser("/account");

  return (
    <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-8 gap-y-2">
      <dt className="text-muted">Email address</dt>
      <dd>{user.email}</dd>
      <dt className="text-muted">Customer since</dt>
      <dd>{day.format(user.createdAt)}</dd>
      {user.role === "staff" && (
        <>
          <dt className="text-muted">Role</dt>
          <dd>Staff</dd>
        </>
      )}
    </dl>
  );
}
