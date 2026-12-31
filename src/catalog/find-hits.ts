import type { SearchHit } from "./search";

// React may render a component several times before it is done, and has to get the same
// promise each time. So the promises live outside of the component.
const answers = new Map<string, Promise<SearchHit[]>>();

/** For `use`, in components that run in the browser. */
export function findHits(words: string): Promise<SearchHit[]> {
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
