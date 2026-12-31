import { afterEach, expect, it, vi } from "vitest";
import { seal, unseal } from "./seal";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
});

it("gives back what was sealed", () => {
  expect(unseal(seal("Größe M"))).toBe("Größe M");
});

it("looks different every time, and does not show the text", () => {
  expect(seal("text")).not.toBe(seal("text"));
  expect(Buffer.from(seal("a secret text"), "base64url").toString()).not.toContain("secret");
});

it("notices each changed byte", () => {
  const bytes = Buffer.from(seal("customer"), "base64url");
  for (const index of bytes.keys()) {
    const changed = Buffer.from(bytes);
    changed.writeUInt8(changed.readUInt8(index) ^ 1, index);
    expect(unseal(changed.toString("base64url"))).toBeUndefined();
  }
});

it.each(["", "abc", "not sealed by us, but long enough for everything"])("rejects %j", (text) => {
  expect(unseal(text)).toBeUndefined();
});

it("cannot read what was sealed with another secret", () => {
  const sealed = seal("text");
  vi.stubEnv("SESSION_SECRET", Buffer.alloc(32, 2).toString("base64"));
  expect(unseal(sealed)).toBeUndefined();
});
