// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import Link from "next/link";
import { createRef } from "react";
import { afterEach, expect, it } from "vitest";
import { Button } from "./button";

afterEach(cleanup);

it("is a button that does not send forms, unless asked to", () => {
  render(
    <>
      <Button>Close</Button>
      <Button type="submit">Save</Button>
    </>,
  );

  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Close" }).type).toBe("button");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Save" }).type).toBe("submit");
});

it("can be a link that looks like a button", () => {
  render(
    <Button as={Link} href="/products">
      Products
    </Button>,
  );

  const link = screen.getByRole("link", { name: "Products" });
  expect(link.getAttribute("href")).toBe("/products");
  expect(link.hasAttribute("type")).toBe(false);
});

it("gives access to the element", () => {
  const ref = createRef<HTMLButtonElement>();
  render(<Button ref={ref}>Close</Button>);

  expect(ref.current).toBe(screen.getByRole("button"));
});

it("accepts only the props of the element that it becomes", () => {
  // `@ts-expect-error` is the test: `pnpm typecheck` fails if a line below it is *not* an error.
  const mistakes = {
    // @ts-expect-error -- A button has no address.
    buttonWithAddress: <Button href="/products" />,
    // @ts-expect-error -- A link needs one.
    linkWithout: <Button as={Link} />,
    // @ts-expect-error -- And it has to exist.
    linkToNowhere: <Button as={Link} href="/prodcuts" />,
  };

  expect(Object.keys(mistakes)).toHaveLength(3);
});
