import { beforeEach, expect, it, vi } from "vitest";
import { request } from "@/shared/shop-api/request";
import { register } from "./register";

vi.mock("@/shared/shop-api/request", () => ({ request: vi.fn() }));
const requestMock = vi.mocked(request);

beforeEach(() => {
  requestMock.mockReset();
});

const GOOD = { email: "ana@example.com", password: "four words are enough" };

function send(input: Record<string, string>) {
  const form = new FormData();
  for (const [name, value] of Object.entries(input)) form.set(name, value);
  return register({ step: "form" }, form);
}

it("does not trouble the shop API with input that cannot be right", async () => {
  expect(await send({ email: "ana", password: "short" })).toEqual({
    step: "form",
    email: "ana",
    errors: {
      email: "Write an address such as ana@example.com.",
      password: "Use at least 12 characters.",
    },
  });
  // Somebody can call the action without our form.
  expect(await send({})).toMatchObject({ step: "form", email: "" });
  expect(requestMock).not.toHaveBeenCalled();
});

it("shows at the email address that it is taken", async () => {
  requestMock.mockResolvedValue({ ok: false, problem: { kind: "conflict", detail: "Taken." } });

  expect(await send(GOOD)).toEqual({
    step: "form",
    email: GOOD.email,
    errors: { email: "Taken." },
  });
});

it("never sends the password back", async () => {
  requestMock.mockResolvedValue({
    ok: false,
    problem: { kind: "too-many-requests", detail: "", retryAfterSeconds: 30 },
  });

  const state = await send(GOOD);

  expect(state).toMatchObject({
    errors: { form: expect.stringContaining("30 seconds") as string },
  });
  expect(JSON.stringify(state)).not.toContain(GOOD.password);
});
