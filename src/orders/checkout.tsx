"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useReducer, useState } from "react";
import { Button } from "@/shared/ui/button";
import { checkoutReducer } from "./checkout-state";
import { placeOrder } from "./place-order";

interface Props {
  canOrder: boolean;
  /** What the customer orders. */
  children: ReactNode;
}

export function Checkout({ canOrder, children }: Props) {
  const [state, dispatch] = useReducer(checkoutReducer, { step: "review" });
  // One key for one order, no matter how many attempts it takes. It must not be created in
  // `submit`, because then each attempt would be a new order.
  const [key, setKey] = useState(() => crypto.randomUUID());

  // Next.js hides a page that somebody leaves, and keeps its state. Only its effects end. Without
  // this one, the next checkout would begin with the "thank you" of the last, and with its key.
  const isPlaced = state.step === "placed";
  useEffect(() => {
    if (!isPlaced) return;
    return () => {
      dispatch({ type: "left" });
      setKey(crypto.randomUUID());
    };
  }, [isPlaced]);

  async function submit() {
    dispatch({ type: "submitted" });
    try {
      dispatch(await placeOrder(key));
    } catch {
      dispatch({ type: "lost" });
    }
  }

  if (state.step === "placed") {
    return (
      <div role="status">
        <p className="text-xl">Thank you. We have your order.</p>
        <p className="mt-2 text-muted">Number {state.orderId}</p>
        <p className="mt-6">
          <Link href="/products">Continue shopping</Link>
        </p>
      </div>
    );
  }

  if (!canOrder) {
    return (
      <p>
        Your cart is empty. <Link href="/products">Look around</Link>
      </p>
    );
  }

  return (
    <>
      {children}
      {state.step === "refused" && (
        <p role="alert" className="mt-6 text-danger">
          {state.message} <Link href="/cart">To the cart</Link>
        </p>
      )}
      {state.step === "unclear" && (
        <p role="alert" className="mt-6 text-danger">
          We did not hear back from the shop. Please try again. You will not order twice.
        </p>
      )}
      <Button
        className="mt-6"
        disabled={state.step === "sending"}
        onClick={() => {
          void submit();
        }}
      >
        {state.step === "sending" ? "Sending your order…" : "Place order"}
      </Button>
    </>
  );
}
