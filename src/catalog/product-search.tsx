"use client";

import Link from "next/link";
import { Suspense, use, useDeferredValue, useState } from "react";
import { FailureBoundary } from "@/shared/failure";
import type { SearchHit } from "./search";

export function ProductSearch() {
  const [words, setWords] = useState("");
  // Follows `words`, but only when its results are ready. Until then it keeps its old value.
  const shownWords = useDeferredValue(words);

  return (
    <>
      <label>
        Search for products
        <input
          type="search"
          value={words}
          onChange={(event) => {
            setWords(event.target.value);
          }}
          className="mt-1 mb-8 block h-11 w-full rounded border border-muted bg-surface px-3"
        />
      </label>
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

// React may render a component several times before it is done, and has to get the same
// promise each time. So the promises live outside of the component.
const answers = new Map<string, Promise<SearchHit[]>>();

function findHits(words: string): Promise<SearchHit[]> {
  const known = answers.get(words);
  if (known) return known;

  const answer = fetchHits(words);
  answers.set(words, answer);
  // Do not remember a failure. "Try again" should send a new request.
  answer.catch(() => answers.delete(words));
  return answer;
}

async function fetchHits(words: string): Promise<SearchHit[]> {
  const response = await fetch(`/api/search?q=${encodeURIComponent(words)}`);
  if (!response.ok) throw new Error(`The search answered with ${String(response.status)}`);
  return (await response.json()) as SearchHit[];
}
