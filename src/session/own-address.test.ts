import { expect, it } from "vitest";
import { ownAddress } from "./own-address";

it.each(["/account", "/products?category=shirts&page=2", "/"])("keeps %s", (address) => {
  expect(ownAddress(address)).toBe(address);
});

it.each([
  "https://evil.example",
  "//evil.example",
  "/\\evil.example",
  "\t//evil.example",
  "javascript:alert(1)",
  "http://",
])("replaces %j", (address) => {
  expect(ownAddress(address)).toBe("/");
});

it("does not build an address of another website from the path", () => {
  // The path of this one begins with two slashes.
  expect(ownAddress("/.//evil.example")).not.toMatch(/^\/[/\\]/);
});
