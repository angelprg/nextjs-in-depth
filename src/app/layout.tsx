import type { Metadata } from "next";

import { SiteFooter } from "@/shared/site-footer";
import { SiteHeader } from "@/shared/site-header";

export const metadata: Metadata = {
  // A page that sets the title "Size guide" gets "Size guide | Shop".
  title: { default: "Shop", template: "%s | Shop" },
  description: "A small clothing shop, built one pull request at a time.",
};

// Every page appears inside this component. It is the only place with `<html>` and `<body>`.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
