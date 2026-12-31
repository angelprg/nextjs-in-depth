// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { VariantId } from "@/shared/brand";
import { STOCK_INTERVAL_MS, useStock } from "./use-stock";

const M = "m" as VariantId;
const L = "l" as VariantId;

function Stock({ of }: { of: VariantId }) {
  return <output>{useStock(of)}</output>;
}

const answer = (available: number) => Promise.resolve(Response.json(available));
const fetchMock = vi.fn<(address: string) => Promise<Response>>();

/** Lets time pass, and React draw what has changed. */
const pass = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset().mockImplementation(() => answer(7));
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
});

it("shows the number, and later the new one", async () => {
  render(<Stock of={M} />);
  await pass(0);
  expect(screen.getByRole("status").textContent).toBe("7");

  fetchMock.mockImplementation(() => answer(6));
  await pass(STOCK_INTERVAL_MS);
  expect(screen.getByRole("status").textContent).toBe("6");
});

// TODO: step 53 repairs these three.
it.fails("asks once if two components need the same number", async () => {
  render(
    <>
      <Stock of={M} />
      <Stock of={M} />
    </>,
  );
  await pass(0);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it.fails("ignores a late answer about another variant", async () => {
  const late = Promise.withResolvers<Response>();
  fetchMock.mockImplementation((address) => (address.endsWith(M) ? late.promise : answer(3)));

  const { rerender } = render(<Stock of={M} />);
  rerender(<Stock of={L} />);
  await pass(0);
  late.resolve(Response.json(7));
  await pass(0);

  expect(screen.getByRole("status").textContent).toBe("3");
});

it.fails("stops asking when nobody needs the number", async () => {
  const { unmount } = render(<Stock of={M} />);
  await pass(0);
  unmount();
  await pass(3 * STOCK_INTERVAL_MS);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
