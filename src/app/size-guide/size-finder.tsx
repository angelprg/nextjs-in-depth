"use client";

import { useState } from "react";

import { findSize, type Size } from "./sizes";

export function SizeFinder({ sizes }: { sizes: Size[] }) {
  // The text of the field, not a number: while someone is typing, it can be empty.
  const [text, setText] = useState("");

  return (
    <p className="mt-8 flex flex-wrap items-center gap-3">
      <label>
        Your chest in cm{" "}
        <input
          type="number"
          className="ml-2 w-28 rounded-md border border-muted bg-surface px-3 py-2"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
          }}
        />
      </label>{" "}
      {/* Screen readers read an `output` aloud when its content changes. */}
      <output className="font-medium">{answer(sizes, text)}</output>
    </p>
  );
}

function answer(sizes: Size[], text: string): string {
  if (text === "") return "";

  const size = findSize(sizes, Number(text));
  return size ? `Your size is ${size.name}.` : "We have no size that fits.";
}
