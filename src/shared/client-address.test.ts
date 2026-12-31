import { expect, it, vi } from "vitest";
import { addressBehind } from "./client-address";

vi.mock("server-only", () => ({}));

it("takes what our own server has added, and not what the visitor claims", () => {
  expect(addressBehind("203.0.113.7", 1)).toBe("203.0.113.7");
  expect(addressBehind("1.1.1.1, 203.0.113.7", 1)).toBe("203.0.113.7");
  // The visitor, and then the load balancer, as the second server has seen it.
  expect(addressBehind("1.1.1.1, 203.0.113.7, 10.0.0.2", 2)).toBe("203.0.113.7");
  expect(addressBehind("2001:db8::1", 1)).toBe("2001:db8::1");
});

it.each([
  ["203.0.113.7", 0],
  [null, 1],
  ["", 1],
  ["unknown", 1],
  // One server less than we expect. Somebody has reached us in another way.
  ["203.0.113.7", 2],
])("does not know the address for %j behind %i servers", (forwarded, trustedProxies) => {
  expect(addressBehind(forwarded, trustedProxies)).toBeUndefined();
});
