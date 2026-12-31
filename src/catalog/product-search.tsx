"use client";

import Link from "next/link";
import { useState } from "react";
import type { SearchHit } from "./search";

export function ProductSearch() {
  const [words, setWords] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);

  async function search(newWords: string) {
    setWords(newWords);
    const response = await fetch(`/api/search?q=${encodeURIComponent(newWords)}`);
    // Nobody checks whether this is still the answer to the current question.
    setHits((await response.json()) as SearchHit[]);
  }

  return (
    <>
      <label>
        Search for products
        <input
          type="search"
          value={words}
          onChange={(event) => void search(event.target.value)}
          className="mt-1 mb-8 block h-11 w-full rounded border border-muted bg-surface px-3"
        />
      </label>
      <SearchHits hits={hits} />
    </>
  );
}

function SearchHits({ hits }: { hits: SearchHit[] }) {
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
