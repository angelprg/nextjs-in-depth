import type { ComponentProps, ElementType } from "react";

const SHAPE =
  "inline-flex h-11 cursor-pointer items-center justify-center rounded px-4 font-medium no-underline disabled:cursor-default disabled:opacity-50";

const LOOKS = {
  primary: "bg-accent text-surface hover:opacity-90",
  secondary: "border border-muted bg-surface text-ink hover:border-ink",
};

interface OwnProps<As extends ElementType> {
  /** What it becomes in the page: a `button`, or something else, such as `Link`. */
  as?: As;
  look?: keyof typeof LOOKS;
  /**
   * For the place of the button, such as a margin, and not for its look. If two classes set the
   * same thing, the order in the style sheet decides, and not the one here.
   */
  className?: string;
}

/** Our own props, and everything that the chosen element accepts. */
export type ButtonProps<As extends ElementType> = OwnProps<As> &
  Omit<ComponentProps<As>, keyof OwnProps<As>>;

export function Button<As extends ElementType = "button">({
  as,
  look = "primary",
  className = "",
  ...rest
}: ButtonProps<As>) {
  const Element: ElementType = as ?? "button";
  // HTML would make it a submit button, which sends any form around it.
  const type = as ? undefined : "button";

  return <Element type={type} className={`${SHAPE} ${LOOKS[look]} ${className}`} {...rest} />;
}
