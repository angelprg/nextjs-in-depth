"use client";

import { Failure } from "@/shared/failure";

/** Appears instead of a page if nothing closer to the failure has caught it. */
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <>
      <h1 className="mb-8 text-3xl font-semibold">Something went wrong</h1>
      <Failure title="We cannot show this page at the moment." retry={retry} />
    </>
  );
}
