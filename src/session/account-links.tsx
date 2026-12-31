import Link from "next/link";
import { Optional } from "@/shared/optional";
import { Button } from "@/shared/ui/button";
import { logOut } from "./log-out";
import { readSession } from "./session";

/** Reads a cookie, so it is different for each visitor. Put it inside of a `Suspense`. */
export function AccountLinks() {
  return (
    // Without Redis, the catalog still works.
    <Optional>
      <Links />
    </Optional>
  );
}

async function Links() {
  const session = await readSession();
  if (!session) return <Link href="/login">Log in</Link>;

  return (
    <div className="flex items-center gap-4">
      <Link href="/account">Account</Link>
      {/* A form and not a link: opening an address should never change anything. */}
      <form action={logOut}>
        <Button type="submit" look="secondary">
          Log out
        </Button>
      </form>
    </div>
  );
}
