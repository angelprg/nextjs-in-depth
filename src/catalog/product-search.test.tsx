// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ProductSearch } from "./product-search";

/** Requests that wait until the test answers them, by the words that were searched for. */
const waiting = new Map<string, (response: Response) => void>();

beforeEach(() => {
  vi.stubGlobal("fetch", (address: string) => {
    const words = new URL(address, "http://shop.test").searchParams.get("q") ?? "";
    return new Promise<Response>((resolve) => waiting.set(words, resolve));
  });
});

afterEach(() => {
  cleanup();
  waiting.clear();
  vi.unstubAllGlobals();
});

// `act` waits until React has finished everything that follows from the change.
const type = (words: string) =>
  act(async () => {
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: words } });
    await Promise.resolve();
  });

const answer = (words: string, name: string) =>
  act(async () => {
    waiting.get(words)?.(Response.json([{ slug: "a", name, price: "€1.00" }]));
    await new Promise((resolve) => setTimeout(resolve));
  });

it("shows what was found", async () => {
  render(<ProductSearch />);
  await type("wool");
  await answer("wool", "Wool Cardigan");

  expect(screen.getByRole("link", { name: "Wool Cardigan" })).toBeDefined();
});

it.fails("shows the answer to the last question, no matter which one arrives last", async () => {
  render(<ProductSearch />);
  await type("wool");
  await type("wool shorts");

  await answer("wool shorts", "Wool Shorts");
  await answer("wool", "Wool Cardigan");

  expect(screen.getByRole("link").textContent).toBe("Wool Shorts");
});
