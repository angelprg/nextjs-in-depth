import { ThemeMenu } from "./theme/theme-menu";

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-6">
        <p className="text-sm text-muted">
          A tutorial project. Nothing here is for sale.{" "}
          <a href="https://github.com/angelprg/nextjs-in-depth">Source code</a>
        </p>
        <ThemeMenu />
      </div>
    </footer>
  );
}
