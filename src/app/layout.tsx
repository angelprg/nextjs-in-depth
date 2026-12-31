import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop",
  description: "A small clothing shop, built one pull request at a time.",
};

// Every page appears inside this component. It is the only place with `<html>` and `<body>`.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
