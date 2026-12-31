import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <h1>Clothes that last</h1>
      <p>
        The catalog opens soon. Until then, <Link href="/size-guide">find your size</Link>.
      </p>
    </>
  );
}
