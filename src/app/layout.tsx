import type { Metadata } from "next";

import { QuickSearch } from "@/catalog/quick-search";
import { SiteFooter } from "@/shared/site-footer";
import { SiteHeader } from "@/shared/site-header";

import "./globals.css";

export const metadata: Metadata = {
  // A page that sets the title "Size guide" gets "Size guide | Shop".
  title: { default: "Shop", template: "%s | Shop" },
  description: "A small clothing shop, built one pull request at a time.",
};

// Every page appears inside this component. It is the only place with `<html>` and `<body>`.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col bg-canvas text-ink">
        <SiteHeader>
          <QuickSearch />
        </SiteHeader>
        <main className="mx-auto w-full max-w-5xl grow px-4 py-12">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
