import { Suspense } from "react";
import { Photo } from "@/catalog/photo";
import { RouteDialog } from "@/shared/ui/route-dialog";

/** Takes the place of the page `photos/[number]` if the visitor comes from the product. */
export default function PhotoDialog({ params }: PageProps<"/products/[slug]/photos/[number]">) {
  return (
    <RouteDialog title="Pictures">
      <Suspense fallback={<div className="aspect-4/5 animate-pulse rounded bg-line" />}>
        {params.then((where) => (
          <Photo {...where} />
        ))}
      </Suspense>
    </RouteDialog>
  );
}
