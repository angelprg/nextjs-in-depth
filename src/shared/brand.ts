declare const brand: unique symbol;

/**
 * A type that is different from its base type, although the value is the same. The extra
 * property exists only for the type checker. No value ever has it.
 */
export type Brand<Base, Name extends string> = Base & { readonly [brand]: Name };

export type ProductId = Brand<string, "ProductId">;
export type VariantId = Brand<string, "VariantId">;
