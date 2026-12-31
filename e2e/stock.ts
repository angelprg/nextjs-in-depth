import { logInAsStaff } from "../scripts/staff";

/** Tests that order something would empty the shop. So they fill the shelf first. */
export async function stockUp(slug: string, variant: string, pieces = 1000) {
  const call = await logInAsStaff();
  const { variants } = await call<{ variants: { id: string; name: string }[] }>(
    "GET",
    `/products/by-slug/${slug}`,
  );
  const id = variants.find(({ name }) => name === variant)?.id ?? "";
  await call("PUT", `/stock/${id}`, { on_hand: pieces });
}
