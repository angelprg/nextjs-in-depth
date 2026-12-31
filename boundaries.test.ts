import { Linter } from "eslint";
import { expect, it } from "vitest";
import { boundaries } from "./boundaries.mjs";

// A rule that never reports anything looks exactly like a project without mistakes.
const problems = (file: string, imported: string) =>
  new Linter()
    .verify(`import { x } from "${imported}"; x();`, boundaries, file)
    .map(({ message }) => message);

it.each([
  ["src/app/page.js", "@/catalog"],
  ["src/app/page.js", "@/shared/ui/button"],
  ["src/catalog/photo.js", "./images"],
  ["src/catalog/size-guide/size-finder.js", "../products"],
  ["src/session/log-in.js", "@/shared/shop-api/request"],
])("%s may use %s", (file, imported) => {
  expect(problems(file, imported)).toEqual([]);
});

it.each([
  ["src/app/page.js", "@/session/session", "inside of another module"],
  ["src/app/page.js", "../session/session", "inside of another module"],
  ["src/catalog/photo.js", "@/session", "must not know"],
  ["src/catalog/size-guide/size-finder.js", "../../session", "must not know"],
  ["src/shared/site-header.js", "@/catalog", "must not know"],
  ["src/shared/site-header.js", "@/catalog/search", "inside of another module"],
])("%s may not use %s", (file, imported, reason) => {
  expect(problems(file, imported).join()).toContain(reason);
});
