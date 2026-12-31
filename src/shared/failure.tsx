"use client";

import { catchError } from "next/error";
import { Button } from "./ui/button";

/** Says that something is broken, and offers another attempt. */
export function Failure({ title, retry }: { title: string; retry: () => void }) {
  return (
    <div role="alert" className="rounded border border-line bg-surface p-6">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-muted">This is our fault, and usually over soon.</p>
      <Button look="secondary" onClick={retry} className="mt-4">
        Try again
      </Button>
    </div>
  );
}

/** Limits a failure to the part of the page inside. The rest stays as it is. */
export const FailureBoundary = catchError(({ title }: { title: string }, { retry }) => (
  <Failure title={title} retry={retry} />
));
