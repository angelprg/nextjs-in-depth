/** Takes the place of the products while they are loading. The same grid keeps the page still. */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <>
      <p role="status" className="sr-only">
        Loading products
      </p>
      <ul aria-hidden className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="animate-pulse">
            <div className="mb-3 aspect-4/5 rounded bg-line" />
            <div className="h-12 rounded bg-line" />
          </li>
        ))}
      </ul>
    </>
  );
}
