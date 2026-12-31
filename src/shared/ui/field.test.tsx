// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { NumberField, SelectField, TextField } from "./field";

afterEach(cleanup);

const describedBy = (element: HTMLElement) =>
  (element.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent);

it("connects the label, the hint and the error with the field", () => {
  render(<TextField label="Password" hint="At least 12 characters" error="Too short" />);
  const field = screen.getByLabelText("Password");

  expect(describedBy(field)).toEqual(["At least 12 characters", "Too short"]);
  expect(field.getAttribute("aria-invalid")).toBe("true");
});

it("says nothing about errors if there are none", () => {
  render(<TextField label="Name" />);
  const field = screen.getByLabelText("Name");

  expect(field.hasAttribute("aria-invalid")).toBe(false);
  expect(field.hasAttribute("aria-describedby")).toBe(false);
});

it("keeps two fields with the same label apart", () => {
  render(
    <>
      <SelectField label="Size" />
      <SelectField label="Size" />
    </>,
  );

  const ids = screen.getAllByLabelText("Size").map(({ id }) => id);
  expect(new Set(ids).size).toBe(2);
});

it("turns text into numbers", async () => {
  const onNumberChange = vi.fn();
  render(<NumberField label="Chest" onNumberChange={onNumberChange} />);
  const field = screen.getByLabelText("Chest");

  await userEvent.type(field, "98");
  expect(onNumberChange).toHaveBeenLastCalledWith(98);

  await userEvent.clear(field);
  expect(onNumberChange).toHaveBeenLastCalledWith(undefined);
});
