import query from "@tanstack/eslint-plugin-query";
import nextVitals from "eslint-config-next/core-web-vitals";
import prettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import { boundaries } from "./boundaries.mjs";

// Later entries win over earlier ones.
export default defineConfig([
  globalIgnores([".next/", "next-env.d.ts", "src/shared/shop-api/generated/"]),

  // The rules of Next.js, React, its hooks and accessibility.
  nextVitals,

  // Rules that ask the type checker, such as "this promise is never awaited".
  {
    files: ["**/*.ts", "**/*.tsx"],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
  },

  // Finds a key that forgets something the question depends on, for example.
  ...query.configs["flat/recommended"],

  // Which part of the application may use which other part.
  ...boundaries,

  // Turns off the rules about layout, because Prettier decides that.
  prettier,
]);
