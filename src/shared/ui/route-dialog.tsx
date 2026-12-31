"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Dialog } from "./dialog";

/** A dialog that is open because of the address. Closing it means going back. */
export function RouteDialog({ title, children }: { title: string; children: ReactNode }) {
  const router = useRouter();
  return (
    <Dialog
      title={title}
      open
      onClose={() => {
        router.back();
      }}
    >
      {children}
    </Dialog>
  );
}
