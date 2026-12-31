import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: "src/shared/shop-api/openapi.json",
  output: "src/shared/shop-api/generated",
  // Only types. Without this list, the generator also writes a client.
  plugins: ["@hey-api/typescript"],
  parser: {
    patch: {
      // FastAPI names an operation after its function, its path and its method, such as
      // `list_products_products_get`. The function alone is unique as well.
      operations: (method, path, operation) => {
        const rest = `${path}_${method}`.replaceAll(/\W/g, "_");
        operation.operationId = operation.operationId?.replace(rest, "");
      },
    },
  },
});
