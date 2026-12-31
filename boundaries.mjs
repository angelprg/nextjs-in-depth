/**
 * The feature modules in `src/`, and which others each of them may use. Without circles, each
 * can be understood and tested without the ones that build on it.
 *
 * @type {Record<string, string[]>}
 */
const MODULES = {
  catalog: [],
  session: [],
  cart: ["session"],
};

const names = Object.keys(MODULES);

/**
 * Forbids the inside of the modules `closed`, and everything of the modules `unknown`.
 *
 * @param {string[]} closed
 * @param {string[]} unknown
 * @returns {import("eslint").Linter.RulesRecord}
 */
function rules(closed, unknown) {
  const patterns = [
    ...closed.map((name) => ({
      // `@/cart/totals` or `../cart/totals`
      regex: `^(@|[./]*)/${name}/`,
      message: "This is the inside of another module. Use what its index.ts exports.",
    })),
    ...unknown.map((name) => ({
      regex: `^(@|[./]*)/${name}$`,
      message: "This module must not know the other one. See boundaries.mjs.",
    })),
  ];
  return { "no-restricted-imports": ["error", { patterns }] };
}

/** Entries for eslint.config.mjs. */
export const boundaries = [
  // Pages may use every module, but only from outside.
  { files: ["src/app/**"], rules: rules(names, []) },
  // The shared code is below all modules, and knows none of them.
  { files: ["src/shared/**"], rules: rules(names, names) },
  ...Object.entries(MODULES).map(([name, allowed]) => {
    const others = names.filter((other) => other !== name);
    return {
      files: [`src/${name}/**`],
      rules: rules(
        others,
        others.filter((other) => !allowed.includes(other)),
      ),
    };
  }),
];
