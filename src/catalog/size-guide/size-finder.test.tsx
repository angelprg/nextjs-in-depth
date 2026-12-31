// This file needs a browser. jsdom imitates one inside Node.js.
// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";

import { SizeFinder } from "./size-finder";
import { sizes } from "./sizes";

// All tests share one document, so each has to remove what it has added.
afterEach(cleanup);

it("answers while the visitor is typing", async () => {
  const user = userEvent.setup();
  render(<SizeFinder sizes={sizes} />);
  const field = screen.getByLabelText("Your chest in cm");
  const answer = screen.getByRole("status");
  expect(answer.textContent).toBe("");

  await user.type(field, "100");
  expect(answer.textContent).toBe("Your size is M.");

  await user.clear(field);
  expect(answer.textContent).toBe("");
});

it("says so if no size fits", async () => {
  const user = userEvent.setup();
  render(<SizeFinder sizes={sizes} />);

  await user.type(screen.getByLabelText("Your chest in cm"), "150");

  expect(screen.getByRole("status").textContent).toBe("We have no size that fits.");
});
