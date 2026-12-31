import { logInAsStaff } from "../scripts/staff";

/** What the shop does with an order. */
export async function decide(orderId: string, decision: "confirm" | "cancel") {
  const call = await logInAsStaff();
  await call("POST", `/orders/${orderId}/${decision}`);
}
