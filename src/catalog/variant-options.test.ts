import { expect, it } from "vitest";
import type { VariantId } from "@/shared/brand";
import { cents } from "@/shared/money";
import { toOptions } from "./variant-options";

const variant = (name: string) => ({ id: name as VariantId, name, price: cents(1000) });

it("splits the name, and sorts sizes from small to large", () => {
  const options = toOptions(["Sand / XL", "Sand / S", "Navy / M", "Sand / M"].map(variant));

  expect(options.map(({ colour, size }) => `${colour} ${size}`)).toEqual([
    "Navy M",
    "Sand S",
    "Sand M",
    "Sand XL",
  ]);
});

it("accepts a name without a size", () => {
  expect(toOptions([variant("Navy")])[0]).toMatchObject({ colour: "Navy", size: "One size" });
});
