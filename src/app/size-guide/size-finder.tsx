"use client";

import { useState } from "react";

import { findSize, type Size } from "./sizes";

export function SizeFinder({ sizes }: { sizes: Size[] }) {
  // The text of the field, not a number: while someone is typing, it can be empty.
  const [text, setText] = useState("");

  return (
    <p>
      <label>
        Your chest in cm{" "}
        <input
          type="number"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
          }}
        />
      </label>{" "}
      {/* Screen readers read an `output` aloud when its content changes. */}
      <output>{answer(sizes, text)}</output>
    </p>
  );
}

function answer(sizes: Size[], text: string): string {
  if (text === "") return "";

  const size = findSize(sizes, Number(text));
  return size ? `Your size is ${size.name}.` : "We have no size that fits.";
}
