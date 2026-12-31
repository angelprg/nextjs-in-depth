"use client";

import { createContext, use } from "react";
import type { VariantOption } from "./variant-options";

export const ChosenVariant = createContext<VariantOption | undefined>(undefined);

/** The variant that the visitor has chosen, for what stands inside of the product details. */
export const useChosenVariant = () => use(ChosenVariant);
