"use client";

import { useCombobox } from "downshift";
import { useRouter } from "next/navigation";
import { catchError } from "next/error";
import { use, useDeferredValue, useState } from "react";
import { findHits } from "./find-hits";
import type { SearchHit } from "./search";

const NOTHING: SearchHit[] = [];

function Combobox() {
  const router = useRouter();
  const [words, setWords] = useState("");
  const shownWords = useDeferredValue(words.trim());
  const hits = shownWords.length < 2 ? NOTHING : use(findHits(shownWords)).slice(0, 6);

  const { isOpen, getInputProps, getMenuProps, getItemProps, highlightedIndex } = useCombobox({
    items: hits,
    inputValue: words,
    // Choosing a product leads to its page. Nothing stays selected here.
    selectedItem: null,
    itemToString: (hit) => hit?.name ?? "",
    onSelectedItemChange: ({ selectedItem }) => {
      setWords("");
      if (selectedItem) router.push(`/products/${selectedItem.slug}`);
    },
  });
  const showsHits = isOpen && hits.length > 0;

  return (
    <div className="relative">
      <input
        {...getInputProps({
          "aria-label": "Go to a product",
          // Downshift also reports the text, but a moment later. Fast typing then loses letters.
          onChange: (event) => {
            setWords(event.currentTarget.value);
          },
        })}
        placeholder="Go to a product"
        className="h-10 w-56 rounded border border-muted bg-surface px-3"
      />
      <ul
        {...getMenuProps({ "aria-label": "Products found" })}
        hidden={!showsHits}
        className="absolute right-0 z-10 mt-1 w-72 rounded border border-line bg-surface p-1 shadow-lg"
      >
        {showsHits &&
          hits.map((hit, index) => (
            <li
              key={hit.slug}
              {...getItemProps({ item: hit, index })}
              className={`flex cursor-pointer justify-between gap-3 rounded px-3 py-2 ${
                index === highlightedIndex ? "bg-canvas" : ""
              }`}
            >
              {hit.name} <span className="text-muted">{hit.price}</span>
            </li>
          ))}
      </ul>
    </div>
  );
}

// If it breaks, it disappears. There is a link to the search page right next to it.
const Boundary = catchError(() => null);

export function QuickSearch() {
  return (
    <Boundary>
      <Combobox />
    </Boundary>
  );
}
