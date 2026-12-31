"use client";

import { Button } from "../ui/button";
import { useMenu } from "../ui/use-menu";
import { chooseTheme, type Theme, THEMES, useTheme } from "./theme";

const NAMES: Record<Theme, string> = { system: "Like my device", light: "Light", dark: "Dark" };

export function ThemeMenu() {
  const { triggerProps, menuProps, itemProps } = useMenu();
  const current = useTheme();

  return (
    <>
      <Button look="secondary" {...triggerProps}>
        Colours
      </Button>
      <div
        {...menuProps}
        className="m-0 mb-1 w-48 rounded border border-line bg-surface p-1 text-ink shadow-lg [position-area:top_span-left]"
      >
        {THEMES.map((theme) => (
          <button
            key={theme}
            type="button"
            {...itemProps(() => {
              chooseTheme(theme);
            })}
            role="menuitemradio"
            aria-checked={theme === current}
            className="block w-full cursor-pointer rounded px-3 py-2 text-left hover:bg-canvas aria-checked:font-semibold"
          >
            {NAMES[theme]}
          </button>
        ))}
      </div>
    </>
  );
}
