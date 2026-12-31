"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { useMenu } from "@/shared/ui/use-menu";

const ITEM = "block w-full cursor-pointer rounded px-3 py-2 text-left hover:bg-canvas";

export function ShareMenu({ name }: { name: string }) {
  const { triggerProps, menuProps, itemProps } = useMenu();
  const [message, setMessage] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setMessage("Link copied.");
    } catch {
      setMessage("Your browser does not allow this. Copy the address above.");
    }
  }

  return (
    <div className="flex items-center gap-3">
      <Button look="secondary" {...triggerProps}>
        Share
      </Button>
      {/* `position-area` places it below the button that has opened it. */}
      <div
        {...menuProps}
        className="m-0 mt-1 w-48 rounded border border-line bg-surface p-1 text-ink shadow-lg [position-area:bottom_span-right]"
      >
        <button type="button" className={ITEM} {...itemProps(() => void copyLink())}>
          Copy the link
        </button>
        <button
          type="button"
          className={ITEM}
          {...itemProps(() => {
            const subject = encodeURIComponent(name);
            const body = encodeURIComponent(location.href);
            location.assign(`mailto:?subject=${subject}&body=${body}`);
          })}
        >
          Send by email
        </button>
      </div>
      <p role="status" className="text-sm text-muted">
        {message}
      </p>
    </div>
  );
}
