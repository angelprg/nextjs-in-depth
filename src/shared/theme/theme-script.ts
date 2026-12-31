// Not in theme.ts: a server component that imports from a file with "use client" gets a
// reference to it, and not the text.
export const THEME_KEY = "theme";

/**
 * Runs in the `head`, before the browser draws anything. It is a text and not a function,
 * because it has to be part of the HTML. A browser may forbid `localStorage`, hence `try`.
 */
export const THEME_SCRIPT = `try{const t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;
