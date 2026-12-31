"use client";

import { type RefObject, useEffect, useEffectEvent } from "react";

/** Calls `onVisible` as soon as the element comes close to the visible part of the page. */
export function useWhenVisible(
  element: RefObject<Element | null>,
  isActive: boolean,
  onVisible: () => void,
) {
  // Always calls the newest `onVisible`, and is no reason to start the effect again.
  const report = useEffectEvent(onVisible);

  useEffect(() => {
    if (!element.current || !isActive) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) report();
      },
      // Begins a little earlier, so that fast readers do not have to wait.
      { rootMargin: "400px" },
    );
    observer.observe(element.current);
    return () => {
      observer.disconnect();
    };
  }, [element, isActive]);
}
