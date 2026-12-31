import Link from "next/link";
import { HomeSections } from "@/catalog/home-sections";
import { Button } from "@/shared/ui/button";

export default function HomePage() {
  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">Clothes that last</h1>
      <p className="mt-6 flex flex-wrap gap-3">
        <Button as={Link} href="/products">
          All products
        </Button>
        <Button as={Link} href="/size-guide" look="secondary">
          Find your size
        </Button>
      </p>
      <HomeSections />
    </>
  );
}
