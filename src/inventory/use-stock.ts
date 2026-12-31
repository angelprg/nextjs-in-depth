"use client";

import { useQuery } from "@tanstack/react-query";
import type { VariantId } from "@/shared/brand";
import { stockQuery } from "./stock-query";

/** The number of pieces that are left, or undefined as long as nobody knows. */
export const useStock = (variantId: VariantId | undefined) => useQuery(stockQuery(variantId)).data;
