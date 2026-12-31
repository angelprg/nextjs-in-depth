import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireUser } from "@/session";
import { formatDay } from "@/shared/day";

export const metadata: Metadata = { title: "Your account" };

export default function AccountPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Your account</h1>
      <Suspense fallback={<p role="status">Loading your account</p>}>
        <Details />
      </Suspense>
      <p className="mt-8">
        <Link href="/orders">Your orders</Link>
      </p>
    </>
  );
}

async function Details() {
  // The check stands where the data is read. Whoever uses this component gets it as well.
  const user = await requireUser("/account");

  return (
    <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-8 gap-y-2">
      <dt className="text-muted">Email address</dt>
      <dd>{user.email}</dd>
      <dt className="text-muted">Customer since</dt>
      <dd>{formatDay(user.createdAt)}</dd>
      {user.role === "staff" && (
        <>
          <dt className="text-muted">Role</dt>
          <dd>Staff</dd>
        </>
      )}
    </dl>
  );
}
