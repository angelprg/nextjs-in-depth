"use client";

import { catchError } from "next/error";

/** Says that something is broken, and offers another attempt. */
export function Failure({ title, retry }: { title: string; retry: () => void }) {
  return (
    <div role="alert" className="rounded border border-line bg-surface p-6">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-muted">This is our fault, and usually over soon.</p>
      <button
        type="button"
        onClick={retry}
        className="mt-4 cursor-pointer rounded border border-line px-4 py-2"
      >
        Try again
      </button>
    </div>
  );
}

/** Limits a failure to the part of the page inside. The rest stays as it is. */
export const FailureBoundary = catchError(({ title }: { title: string }, { retry }) => (
  <Failure title={title} retry={retry} />
));
