/** Where a checkout can be. Each step has only the data that exists at that moment. */
export type CheckoutState =
  | { step: "review" }
  | { step: "sending" }
  /** The shop has said no. */
  | { step: "refused"; message: string }
  /** We do not know what the shop has said, or whether it has heard us at all. */
  | { step: "unclear" }
  | { step: "placed"; orderId: string };

/** What can happen. */
export type CheckoutEvent =
  | { type: "submitted" }
  | { type: "accepted"; orderId: string }
  | { type: "refused"; message: string }
  | { type: "lost" }
  /** The customer has gone to another page. */
  | { type: "left" };

/**
 * The next step after an event. An event that does not fit the step changes nothing: a second
 * click while the first order is on its way, for example.
 */
export function checkoutReducer(state: CheckoutState, event: CheckoutEvent): CheckoutState {
  switch (event.type) {
    case "submitted":
      return state.step === "sending" || state.step === "placed" ? state : { step: "sending" };
    case "accepted":
      return state.step === "sending" ? { step: "placed", orderId: event.orderId } : state;
    case "refused":
      return state.step === "sending" ? { step: "refused", message: event.message } : state;
    case "lost":
      return state.step === "sending" ? { step: "unclear" } : state;
    case "left":
      return state.step === "placed" ? { step: "review" } : state;
  }
}
