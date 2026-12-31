// What the scripts share: using the shop API as a member of the staff.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

export const API = process.env.SHOP_API_URL ?? "http://localhost:8000";

// An account for this laptop only.
const STAFF = { email: "staff@example.com", password: "staff-password-1" };

type Call = <Answer>(method: string, path: string, body?: unknown) => Promise<Answer>;

/** Returns a function that sends requests as a member of the staff. */
export async function logInAsStaff(): Promise<Call> {
  const registration = await fetch(`${API}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(STAFF),
  });
  // 409: the account exists already.
  if (!registration.ok && registration.status !== 409) throw new Error(await registration.text());

  // The API has no endpoint for this on purpose. It is a command on its server.
  const command = ["compose", "exec", "-T", "api", "python", "-m", "shop.make_staff", STAFF.email];
  // Not `execFileSync`. It stops everything here, and then nobody notices that the API has closed
  // a connection in the meantime. The next request would use it, and fail.
  await promisify(execFile)("docker", command);

  const login = await fetch(`${API}/auth/token`, {
    method: "POST",
    body: new URLSearchParams({ username: STAFF.email, password: STAFF.password }),
  });
  if (!login.ok) throw new Error(await login.text());
  const { access_token } = (await login.json()) as { access_token: string };

  return async <Answer>(method: string, path: string, body?: unknown) => {
    const response = await fetch(API + path, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${access_token}` },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`${method} ${path}: ${String(response.status)} ${await response.text()}`);
    }
    return (await response.json()) as Answer;
  };
}
