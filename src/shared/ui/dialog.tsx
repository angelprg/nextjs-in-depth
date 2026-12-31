"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { Button } from "./button";

interface DialogProps {
  title: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** A window above the page. Its owner decides whether it is open. */
export function Dialog({ title, open, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Whether a `dialog` is modal cannot be written as an attribute, only by calling a method.
  // So this is a case for an effect: it brings something outside of React in line.
  useEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    dialog?.showModal();
    // Runs when `open` changes, and when the component leaves the page.
    return () => {
      dialog?.close();
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // Escape was pressed. The browser would now close the dialog by itself, but only its
      // owner decides that. The event `close` is no alternative: it also follows our own `close()`.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // The dark area belongs to the dialog itself, everything else to an element inside.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-full max-w-lg rounded-lg bg-surface text-ink backdrop:bg-black/50"
    >
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-xl font-semibold">
            {title}
          </h2>
          <Button look="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
