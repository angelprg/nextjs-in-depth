"use client";

import Link from "next/link";
import { Suspense, use, useDeferredValue, useState } from "react";
import { FailureBoundary } from "@/shared/failure";
import { TextField } from "@/shared/ui/field";
import { findHits } from "./find-hits";

export function ProductSearch() {
  const [words, setWords] = useState("");
  // Follows `words`, but only when its results are ready. Until then it keeps its old value.
  const shownWords = useDeferredValue(words);

  return (
    <>
      <TextField
        label="Search for products"
        type="search"
        value={words}
        onChange={(event) => {
          setWords(event.target.value);
        }}
        className="mb-8"
      />
      <FailureBoundary title="The search does not work at the moment.">
        <Suspense fallback={<p role="status">Searching</p>}>
          <div className={words === shownWords ? "" : "opacity-50 transition-opacity"}>
            <SearchHits words={shownWords.trim()} />
          </div>
        </Suspense>
      </FailureBoundary>
    </>
  );
}

function SearchHits({ words }: { words: string }) {
  if (words.length < 2) return null;

  // Waits for the answer to these words, and to no others.
  const hits = use(findHits(words));
  if (hits.length === 0) return <p>Nothing found for “{words}”.</p>;

  return (
    <ul aria-label="Results" className="divide-y divide-line">
      {hits.map(({ slug, name, price }) => (
        <li key={slug} className="flex justify-between py-3">
          <Link href={`/products/${slug}`}>{name}</Link>
          <span className="text-muted">{price}</span>
        </li>
      ))}
    </ul>
  );
}
