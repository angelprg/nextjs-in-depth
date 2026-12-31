"use client";

import { useState } from "react";
import { NumberField } from "@/shared/ui/field";
import { findSize, type Size } from "./sizes";

export function SizeFinder({ sizes }: { sizes: Size[] }) {
  // The browser keeps the text of the field. We only need to know the number.
  const [chest, setChest] = useState<number>();

  return (
    <div className="mt-8 max-w-60">
      <NumberField
        label="Your chest in cm"
        hint="Measure around the widest part."
        onNumberChange={setChest}
      />
      {/* Screen readers read an `output` aloud when its content changes. */}
      <output className="mt-3 block font-medium">{answer(sizes, chest)}</output>
    </div>
  );
}

function answer(sizes: Size[], chest: number | undefined): string {
  if (chest === undefined) return "";

  const size = findSize(sizes, chest);
  return size ? `Your size is ${size.name}.` : "We have no size that fits.";
}
