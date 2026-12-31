import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight">Clothes that last</h1>
      <p className="mt-4 text-lg text-muted">
        The catalog opens soon. Until then, <Link href="/size-guide">find your size</Link>.
      </p>
    </>
  );
}
