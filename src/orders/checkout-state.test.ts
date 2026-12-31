import { expect, it } from "vitest";
import { type CheckoutEvent, checkoutReducer, type CheckoutState } from "./checkout-state";

const after = (...events: CheckoutEvent[]) =>
  events.reduce<CheckoutState>(checkoutReducer, { step: "review" });

const submitted: CheckoutEvent = { type: "submitted" };
const accepted: CheckoutEvent = { type: "accepted", orderId: "1" };
const refused: CheckoutEvent = { type: "refused", message: "Sold out" };
const lost: CheckoutEvent = { type: "lost" };

it("goes from the review to the order", () => {
  expect(after(submitted)).toEqual({ step: "sending" });
  expect(after(submitted, accepted)).toEqual({ step: "placed", orderId: "1" });
});

it("allows another attempt, without the message of the last one", () => {
  expect(after(submitted, refused)).toEqual({ step: "refused", message: "Sold out" });
  expect(after(submitted, refused, submitted)).toEqual({ step: "sending" });
  expect(after(submitted, lost, submitted, accepted)).toMatchObject({ step: "placed" });
});

it("starts again after an order, and only then", () => {
  expect(after(submitted, accepted, { type: "left" })).toEqual({ step: "review" });
  expect(after(submitted, lost, { type: "left" })).toEqual({ step: "unclear" });
});

it("ignores what does not fit", () => {
  expect(after(accepted)).toEqual({ step: "review" });
  expect(after(submitted, submitted)).toEqual({ step: "sending" });
  // An order that has been placed stays placed, whatever arrives afterwards.
  for (const late of [submitted, refused, lost]) {
    expect(after(submitted, accepted, late)).toEqual({ step: "placed", orderId: "1" });
  }
});
