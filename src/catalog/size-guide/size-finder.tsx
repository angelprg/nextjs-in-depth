"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { NumberField } from "@/shared/ui/field";
import { findSize, type Size } from "./sizes";

interface SizeFinderProps {
  sizes: Size[];
  /** Offers to choose the size that was found. */
  onChoose?: (size: string) => void;
}

export function SizeFinder({ sizes, onChoose }: SizeFinderProps) {
  // The browser keeps the text of the field. We only need to know the number.
  const [chest, setChest] = useState<number>();
  const size = chest === undefined ? undefined : findSize(sizes, chest);

  return (
    <>
      <NumberField
        label="Your chest in cm"
        hint="Measure around the widest part."
        onNumberChange={setChest}
      />
      {/* Screen readers read an `output` aloud when its content changes. */}
      <output className="mt-3 block font-medium">
        {size && `Your size is ${size.name}.`}
        {chest !== undefined && !size && "We have no size that fits."}
      </output>
      {size && onChoose && (
        <Button
          onClick={() => {
            onChoose(size.name);
          }}
          className="mt-4"
        >
          Choose {size.name}
        </Button>
      )}
    </>
  );
}
