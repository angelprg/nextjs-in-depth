"use client";

import { queryOptions, skipToken, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import type { OrderStatus } from "@/shared/shop-api/generated";

const RETRY_MS = 5000;

/** Nobody asks for this status. It is written by the effect below, when there are news. */
const statusQuery = (orderId: string) =>
  queryOptions<OrderStatus>({
    queryKey: ["order-status", orderId],
    queryFn: skipToken,
    staleTime: Infinity,
  });

/** The status of an order, and each new one while the page is open. `known` is from the server. */
export function useOrderStatus(orderId: string, known: OrderStatus): OrderStatus {
  const client = useQueryClient();
  const { data: news } = useQuery(statusQuery(orderId));
  // Only "pending" can change. Otherwise the server is right, and what we have heard may be old.
  const status = known === "pending" && news ? news : known;
  const canChange = status === "pending";

  useEffect(() => {
    if (!canChange) return;
    let source: EventSource;
    let timer: ReturnType<typeof setTimeout>;

    function connect() {
      source = new EventSource(`/api/orders/${orderId}/events`);
      source.onmessage = ({ data }: MessageEvent<string>) => {
        const message = JSON.parse(data) as { status: OrderStatus };
        client.setQueryData(statusQuery(orderId).queryKey, message.status);
      };
      source.onerror = () => {
        // After a broken connection, the browser tries again by itself. After an answer such
        // as 500 it gives up, and then we have to do it.
        if (source.readyState === EventSource.CLOSED) timer = setTimeout(connect, RETRY_MS);
      };
    }

    connect();
    return () => {
      clearTimeout(timer);
      source.close();
    };
  }, [canChange, client, orderId]);

  return status;
}
