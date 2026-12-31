/** @type {import("prettier").Config} */
const config = {
  printWidth: 100,
  // Sorts the classes in the order in which Tailwind applies them.
  plugins: ["prettier-plugin-tailwindcss"],
  tailwindStylesheet: "./src/app/globals.css",
};

export default config;
