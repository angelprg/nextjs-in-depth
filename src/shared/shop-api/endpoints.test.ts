import { expectTypeOf, it } from "vitest";
import type { Endpoint, Endpoints, Input, InputArguments, Output } from "./endpoints";
import type { CategoryRead, ProductRead } from "./generated";

// These tests run in the type checker. If one is wrong, `pnpm typecheck` fails.

/** The names of all endpoints whose address differs from the one in the contract. */
type Misnamed = {
  [Name in Endpoint]: Name extends `${string} ${infer Path}`
    ? Path extends Endpoints[Name]["input"]["url"]
      ? never
      : Name
    : Name;
}[Endpoint];

it("uses the addresses of the contract", () => {
  expectTypeOf<Misnamed>().toBeNever();
});

it("knows the answers", () => {
  expectTypeOf<Output<"GET /categories">>().toEqualTypeOf<CategoryRead[]>();
  expectTypeOf<Output<"GET /products/{product_id}">>().toEqualTypeOf<ProductRead>();
});

it("only offers the parts that an endpoint has", () => {
  expectTypeOf<keyof Input<"GET /products">>().toEqualTypeOf<"query">();
  expectTypeOf<keyof Input<"POST /users">>().toEqualTypeOf<"body">();
  expectTypeOf<Input<"GET /products/{product_id}">>().toEqualTypeOf<{
    path: { product_id: string };
  }>();
});

it("requires input only where something is required", () => {
  expectTypeOf<InputArguments<"GET /categories">>().toEqualTypeOf<[]>();
  expectTypeOf<InputArguments<"GET /products">>().toEqualTypeOf<[input?: Input<"GET /products">]>();
  expectTypeOf<InputArguments<"POST /users">>().toEqualTypeOf<[input: Input<"POST /users">]>();
});
