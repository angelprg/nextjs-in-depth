import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { request, requestAs } from "./request";
import { ShopApiError } from "./result";

vi.mock("server-only", () => ({}));

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  // A new one for each call, because the body of a response can only be read once.
  fetchMock.mockImplementation(() => Promise.resolve(Response.json({})));
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

const problemAnswer = (status: number, body: object) =>
  Response.json(body, { status, headers: { "Content-Type": "application/problem+json" } });

const requestedAddress = () => (fetchMock.mock.lastCall?.[0] as URL).href;

it("returns the answer", async () => {
  fetchMock.mockResolvedValue(Response.json([{ id: "1", name: "Shirts", slug: "shirts" }]));

  const result = await request("GET /categories");

  expect(result).toEqual({ ok: true, data: [{ id: "1", name: "Shirts", slug: "shirts" }] });
});

it("writes the query into the address, and leaves out what is missing", async () => {
  await request("GET /products", { query: { category: "shirts", limit: 5, cursor: undefined } });
  expect(requestedAddress()).toBe("http://shop.test/products?category=shirts&limit=5");

  await request("GET /stock", { query: { variant_id: ["1", "2"] } });
  expect(requestedAddress()).toBe("http://shop.test/stock?variant_id=1&variant_id=2");
});

it("escapes path parameters", async () => {
  await request("GET /products/{product_id}", { path: { product_id: "../users" } });
  expect(requestedAddress()).toBe("http://shop.test/products/..%2Fusers");
});

it("sends a body as JSON", async () => {
  const body = { email: "ana@example.com", password: "a long password" };
  await request("POST /users", { body });

  expect(fetchMock.mock.lastCall?.[1]).toMatchObject({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
});

it("returns a refusal as a value", async () => {
  const errors = [{ location: ["body", "email"], message: "is not an email address" }];
  fetchMock.mockResolvedValue(problemAnswer(422, { detail: "Not valid", errors }));

  const result = await request("POST /users", { body: { email: "ana", password: "" } });

  expect(result).toEqual({
    ok: false,
    problem: {
      kind: "invalid",
      detail: "Not valid",
      fields: [{ name: "email", message: "is not an email address" }],
    },
  });
});

it.each([
  ["reports a broken server", () => problemAnswer(500, { detail: "Oops" })],
  ["is answered by something else", () => new Response("<h1>Bad gateway</h1>", { status: 502 })],
])("throws when the shop API %s", async (_, answer) => {
  fetchMock.mockResolvedValue(answer());
  await expect(request("GET /products")).rejects.toThrow(ShopApiError);
});

it("throws when the shop API cannot be reached", async () => {
  fetchMock.mockRejectedValue(new TypeError("fetch failed"));
  await expect(request("GET /products")).rejects.toThrow("did not reach the shop API");
});

it("sends a login as a form, which its standard prescribes", async () => {
  fetchMock.mockResolvedValue(Response.json({}));
  await request("POST /auth/token", { body: { username: "ana@example.com", password: "a&b" } });

  const { body } = fetchMock.mock.lastCall?.[1] ?? {};
  // `fetch` sets the right Content-Type for this kind of body.
  expect(body).toBeInstanceOf(URLSearchParams);
  expect((body as URLSearchParams).toString()).toBe("username=ana%40example.com&password=a%26b");
});

it("sends the address of a visitor together with our secret", async () => {
  await requestAs({ clientAddress: "203.0.113.7" }, "GET /categories");
  expect(fetchMock.mock.lastCall?.[1]?.headers).toEqual({
    "X-Client-Address": "203.0.113.7",
    "X-Storefront-Secret": "x".repeat(32),
  });

  // The secret is only for requests that need it.
  await requestAs({ clientAddress: undefined }, "GET /categories");
  expect(fetchMock.mock.lastCall?.[1]?.headers).toEqual({});
});

it("sends the token of a user, and none without one", async () => {
  await requestAs({ accessToken: "abc" }, "GET /users/me");
  expect(fetchMock.mock.lastCall?.[1]?.headers).toEqual({ Authorization: "Bearer abc" });

  await request("GET /categories");
  expect(fetchMock.mock.lastCall?.[1]?.headers).toEqual({});
});

it("sends the headers of an endpoint, and leaves out what is missing", async () => {
  await request("POST /orders", { headers: { "idempotency-key": "abc" } });
  expect(fetchMock.mock.lastCall?.[1]?.headers).toEqual({ "idempotency-key": "abc" });

  await request("POST /orders", { headers: { "idempotency-key": undefined } });
  expect(fetchMock.mock.lastCall?.[1]?.headers).toEqual({});
});
