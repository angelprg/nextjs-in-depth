import type { Metadata } from "next";

import { Suspense } from "react";
import { CartLink } from "@/cart";
import { QuickSearch } from "@/catalog";
import { AccountLinks } from "@/session";
import { QueryProvider } from "@/shared/query-provider";
import { SiteFooter } from "@/shared/site-footer";
import { SiteHeader } from "@/shared/site-header";
import { THEME_SCRIPT } from "@/shared/theme/theme-script";

import "./globals.css";

export const metadata: Metadata = {
  // A page that sets the title "Size guide" gets "Size guide | Shop".
  title: { default: "Shop", template: "%s | Shop" },
  description: "A small clothing shop, built one pull request at a time.",
};

// Every page appears inside this component. It is the only place with `<html>` and `<body>`.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script changes <html> before React sees it. That is intended, so React stays quiet.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-canvas text-ink">
        <SiteHeader>
          <div className="flex flex-wrap items-center gap-4">
            <QuickSearch />
            <CartLink />
            {/* The rest of the page is the same for everybody, and does not wait for this. */}
            <Suspense>
              <AccountLinks />
            </Suspense>
          </div>
        </SiteHeader>
        <main className="mx-auto w-full max-w-5xl grow px-4 py-12">
          <QueryProvider>{children}</QueryProvider>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
