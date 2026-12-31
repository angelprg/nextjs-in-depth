// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it } from "vitest";
import type { VariantId } from "@/shared/brand";
import { cents } from "@/shared/money";
import { VariantPicker } from "./variant-picker";

afterEach(cleanup);

const option = (colour: string, size: string, price: number) => ({
  id: `${colour}-${size}` as VariantId,
  name: `${colour} / ${size}`,
  colour,
  size,
  price: cents(price),
});

const OPTIONS = [option("Navy", "S", 3900), option("Navy", "XL", 4400), option("Sand", "S", 3900)];

const radio = (name: string) => screen.getByRole<HTMLInputElement>("radio", { name });

it("shows the price of the chosen variant", async () => {
  render(<VariantPicker options={OPTIONS} />);
  expect(screen.getByText("from €39.00")).toBeDefined();

  await userEvent.click(radio("XL"));

  expect(screen.getByText("€44.00")).toBeDefined();
});

it("keeps the size if the new colour has it, and forgets it otherwise", async () => {
  render(<VariantPicker options={OPTIONS} />);

  await userEvent.click(radio("S"));
  await userEvent.click(radio("Sand"));
  expect(radio("S").checked).toBe(true);

  await userEvent.click(radio("Navy"));
  await userEvent.click(radio("XL"));
  await userEvent.click(radio("Sand"));
  expect(radio("S").checked).toBe(false);
  expect(screen.queryByRole("radio", { name: "XL" })).toBeNull();
});
