"use client";

import { useSyncExternalStore } from "react";
import { THEME_KEY } from "./theme-script";

export const THEMES = ["system", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

// The truth is the attribute of <html>. The CSS reads it, and so do we.
const readTheme = (): Theme =>
  THEMES.find((theme) => theme === document.documentElement.dataset.theme) ?? "system";

function show(theme: string | null | undefined) {
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
  for (const listener of listeners) listener();
}

export function chooseTheme(theme: Theme) {
  show(theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Then the choice is only valid for this page.
  }
}

const listeners = new Set<() => void>();

// Sent to all other windows of the shop, so that they change as well.
const onStorage = (event: StorageEvent) => {
  if (event.key === THEME_KEY) show(event.newValue);
};

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

/** The chosen theme. While the page is made on the server, nobody can know it. */
export const useTheme = (): Theme | undefined =>
  useSyncExternalStore<Theme | undefined>(subscribe, readTheme, () => undefined);
