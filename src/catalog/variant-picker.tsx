"use client";

import { useState } from "react";
import { formatPrice } from "@/shared/money";
import { priceRange } from "./price-range";
import type { VariantOption } from "./variant-options";

export function VariantPicker({ options }: { options: VariantOption[] }) {
  // Only what the visitor has chosen is state.
  const [colour, setColour] = useState(options[0]?.colour);
  const [size, setSize] = useState<string>();

  // Everything else follows from it, and is calculated each time.
  const inColour = options.filter((option) => option.colour === colour);
  const chosen = inColour.find((option) => option.size === size);

  return (
    <div className="mt-6 space-y-6">
      <p className="text-xl" aria-live="polite">
        {chosen ? formatPrice(chosen.price) : priceRange(inColour.map(({ price }) => price))}
      </p>
      <Choice
        title="Colour"
        values={[...new Set(options.map((option) => option.colour))]}
        value={colour}
        onChange={setColour}
      />
      <Choice
        title="Size"
        values={inColour.map((option) => option.size)}
        // The new colour may not exist in the chosen size. Then no size is chosen.
        value={chosen?.size}
        onChange={setSize}
      />
    </div>
  );
}

interface ChoiceProps {
  title: string;
  values: string[];
  value: string | undefined;
  onChange: (value: string) => void;
}

/** Radio buttons that look like tiles. The browser provides the arrow keys. */
function Choice({ title, values, value, onChange }: ChoiceProps) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {values.map((candidate) => (
          <label
            key={candidate}
            className="cursor-pointer rounded border border-line bg-surface px-4 py-2 has-checked:border-accent has-checked:text-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name={title}
              value={candidate}
              checked={candidate === value}
              onChange={() => {
                onChange(candidate);
              }}
              className="sr-only"
            />
            {candidate}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
