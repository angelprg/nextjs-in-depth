"use client";

import { type KeyboardEvent, type ToggleEvent, useId, useRef } from "react";

const STEPS: Record<string, (index: number, count: number) => number> = {
  ArrowDown: (index, count) => (index + 1) % count,
  ArrowUp: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

/**
 * The behaviour of a menu, without any appearance. Spread the results over your own elements.
 * The browser opens and closes it, also with Escape or a click elsewhere.
 */
export function useMenu() {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const items = () => [...(ref.current?.querySelectorAll<HTMLElement>("[role^=menuitem]") ?? [])];

  return {
    triggerProps: { type: "button", popoverTarget: id, "aria-haspopup": "menu" } as const,

    menuProps: {
      id,
      ref,
      popover: "auto",
      role: "menu",
      onToggle(event: ToggleEvent) {
        if (event.newState === "open") items()[0]?.focus();
      },
      onKeyDown(event: KeyboardEvent) {
        const step = STEPS[event.key];
        if (!step) return;
        event.preventDefault();
        const all = items();
        const current = all.findIndex((item) => item === document.activeElement);
        all[step(current, all.length)]?.focus();
      },
    } as const,

    itemProps: (onChoose: () => void) =>
      ({
        role: "menuitem",
        // The arrow keys lead to the items, not the key Tab.
        tabIndex: -1,
        onClick() {
          onChoose();
          ref.current?.hidePopover();
        },
      }) as const,
  };
}
