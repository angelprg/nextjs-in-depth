import { expect, it } from "vitest";
import { parseFilters } from "./filters";
import { addressOf } from "./list-address";

it("reads filters from the address", () => {
  expect(parseFilters({ category: "shirts", sort: "name", min: "20", max: "" })).toEqual({
    category: "shirts",
    sort: "name",
    min: 20,
    max: undefined,
  });
});

it.each([
  { sort: "cheapest" },
  { min: "a lot" },
  { min: "-5" },
  { category: "Not a slug" },
  { category: ["shirts", "jackets"] },
  { unknown: "1" },
])("ignores %j", (searchParams) => {
  expect(parseFilters(searchParams)).toEqual({ sort: "newest" });
});

it("exchanges limits that are the wrong way round", () => {
  expect(parseFilters({ min: "90", max: "20" })).toMatchObject({ min: 20, max: 90 });
});

it("writes only what differs from the plain list", () => {
  expect(addressOf({ sort: "newest", min: undefined, max: "" })).toBe("/products");
  expect(addressOf({ category: "shirts", min: 20 })).toBe("/products?category=shirts&min=20");
});

it("reads what it has written", () => {
  const filters = parseFilters({ category: "shirts", sort: "oldest", max: "90", cursor: "a=&b" });
  const query = new URL(addressOf(filters), "http://shop.test").searchParams;

  expect(parseFilters(Object.fromEntries(query))).toEqual(filters);
});
