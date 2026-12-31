import type {
  AddItemData,
  AddItemResponses,
  FollowOrderData,
  FollowOrderResponses,
  ListCategoriesData,
  ListCategoriesResponses,
  ListImagesData,
  ListImagesResponses,
  ListOrdersData,
  ListOrdersResponses,
  ListProductsData,
  ListProductsResponses,
  LogInData,
  LogInResponses,
  LogOutData,
  LogOutResponses,
  PlaceOrderData,
  PlaceOrderResponses,
  ReadAvailabilityData,
  ReadAvailabilityResponses,
  ReadCartData,
  ReadCartResponses,
  ReadCurrentUserData,
  ReadCurrentUserResponses,
  ReadOrderData,
  ReadOrderResponses,
  ReadProductBySlugData,
  ReadProductBySlugResponses,
  ReadProductData,
  ReadProductResponses,
  RefreshData,
  RefreshResponses,
  RemoveItemData,
  RemoveItemResponses,
  RegisterData,
  RegisterResponses,
  SearchProductsData,
  SearchProductsResponses,
  SetQuantityData,
  SetQuantityResponses,
} from "./generated";

/** Every part of the shop API that we use: what goes in, and what comes out. */
export interface Endpoints {
  "GET /cart": { input: ReadCartData; output: ReadCartResponses };
  "GET /categories": { input: ListCategoriesData; output: ListCategoriesResponses };
  "GET /orders": { input: ListOrdersData; output: ListOrdersResponses };
  "GET /orders/{order_id}": { input: ReadOrderData; output: ReadOrderResponses };
  "GET /orders/{order_id}/events": { input: FollowOrderData; output: FollowOrderResponses };
  "GET /products": { input: ListProductsData; output: ListProductsResponses };
  "GET /products/by-slug/{slug}": {
    input: ReadProductBySlugData;
    output: ReadProductBySlugResponses;
  };
  "GET /products/search": { input: SearchProductsData; output: SearchProductsResponses };
  "GET /products/{product_id}/images": { input: ListImagesData; output: ListImagesResponses };
  "GET /products/{product_id}": { input: ReadProductData; output: ReadProductResponses };
  "GET /stock": { input: ReadAvailabilityData; output: ReadAvailabilityResponses };
  "GET /users/me": { input: ReadCurrentUserData; output: ReadCurrentUserResponses };
  "POST /auth/logout": { input: LogOutData; output: LogOutResponses };
  "POST /auth/refresh": { input: RefreshData; output: RefreshResponses };
  "POST /auth/token": { input: LogInData; output: LogInResponses };
  "POST /cart/items": { input: AddItemData; output: AddItemResponses };
  "PUT /cart/items/{variant_id}": { input: SetQuantityData; output: SetQuantityResponses };
  "DELETE /cart/items/{variant_id}": { input: RemoveItemData; output: RemoveItemResponses };
  "POST /orders": { input: PlaceOrderData; output: PlaceOrderResponses };
  "POST /users": { input: RegisterData; output: RegisterResponses };
}

export type Endpoint = keyof Endpoints;

/**
 * What the caller has to give: the generated type without `url`, and without the parts
 * this endpoint does not have. The generator marks those as `never`.
 */
export type Input<Name extends Endpoint> = {
  [
    Part in keyof Endpoints[Name]["input"] as Part extends "url"
      ? never
      : [Endpoints[Name]["input"][Part]] extends [undefined]
        ? never
        : Part
  ]: Endpoints[Name]["input"][Part];
};

/** The body of a successful answer. Status 204 has none, which the generator calls `void`. */
export type Output<Name extends Endpoint> = Endpoints[Name]["output"] extends infer Responses
  ? Responses[keyof Responses]
  : never;

/**
 * The arguments after the endpoint: none if it has no input, and an optional one if
 * everything in the input is optional. To find that out, we make everything optional once
 * more, and see whether that changed something.
 */
export type InputArguments<Name extends Endpoint> = [keyof Input<Name>] extends [never]
  ? []
  : Partial<Input<Name>> extends Input<Name>
    ? [input?: Input<Name>]
    : [input: Input<Name>];
