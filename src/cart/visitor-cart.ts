import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { findProduct } from "@/catalog";
import type { VariantId } from "@/shared/brand";
import { cents } from "@/shared/money";
import { request } from "@/shared/shop-api/request";
import { dataOf, type Result } from "@/shared/shop-api/result";
import { type Cart, type CartLine, type CartStore, type Item, MAX_QUANTITY, toCart } from "./cart";

const COOKIE = "cart";
// A cookie holds about 4000 characters. A line needs up to 172, with its quotes escaped.
const MAX_LINES = 20;

/** The cookie holds no prices and no names. They can change, and visitors can edit cookies. */
const Entries = z
  .array(
    z.object({
      variantId: z.uuid().transform((id) => id as VariantId),
      slug: z.string().max(60),
      quantity: z.number().int().min(1).max(MAX_QUANTITY),
    }),
  )
  .max(MAX_LINES);

export async function readEntries(): Promise<Item[]> {
  const text = (await cookies()).get(COOKIE)?.value;
  if (!text) return [];
  try {
    return Entries.parse(JSON.parse(text));
  } catch {
    // Somebody has changed it, or an older version of this application has written it.
    return [];
  }
}

export async function writeEntries(entries: Item[]): Promise<void> {
  const jar = await cookies();
  if (entries.length === 0) jar.delete(COOKIE);
  else {
    jar.set(COOKIE, JSON.stringify(entries), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 30 * 24 * 60 * 60,
    });
  }
}

/** The cart of somebody who has not logged in. Their browser keeps it. */
export const visitorCart: CartStore = {
  async read() {
    return complete(await readEntries());
  },

  async count() {
    return (await readEntries()).reduce((sum, { quantity }) => sum + quantity, 0);
  },

  async add({ variantId, slug, quantity }) {
    const entries = await readEntries();
    const present = entries.find((entry) => entry.variantId === variantId);
    if (present) return this.setQuantity(variantId, present.quantity + quantity);

    if (entries.length === MAX_LINES) return refuse("Please log in to add more products.");
    const product = await findProduct(slug);
    if (!product?.variants.some(({ id }) => id === variantId)) {
      return { ok: false, problem: { kind: "not-found", detail: "There is no such variant." } };
    }
    return save([...entries, { variantId, slug, quantity }]);
  },

  async setQuantity(variantId, quantity) {
    if (quantity > MAX_QUANTITY) {
      return refuse(`A cart holds at most ${String(MAX_QUANTITY)} pieces of a variant.`);
    }
    const entries = await readEntries();
    return save(
      entries
        .map((entry) => (entry.variantId === variantId ? { ...entry, quantity } : entry))
        .filter((entry) => entry.quantity > 0),
    );
  },
};

const refuse = (detail: string): Result<Cart> => ({
  ok: false,
  problem: { kind: "invalid", detail, fields: [] },
});

async function save(entries: Item[]): Promise<Result<Cart>> {
  await writeEntries(entries);
  return { ok: true, data: await complete(entries) };
}

/** Adds everything that is not in the cookie. What the shop no longer has disappears. */
async function complete(entries: Item[]): Promise<Cart> {
  if (entries.length === 0) return toCart([]);
  const [stock, ...lines] = await Promise.all([
    request("GET /stock", { query: { variant_id: entries.map(({ variantId }) => variantId) } }),
    ...entries.map(toLine),
  ]);
  const available = new Map(dataOf(stock).map((entry) => [entry.variant_id, entry.available]));

  return toCart(
    lines
      .filter((line) => line !== undefined)
      .map((line) => ({ ...line, available: available.get(line.variantId) ?? 0 })),
  );
}

async function toLine({
  variantId,
  slug,
  quantity,
}: Item): Promise<Omit<CartLine, "available"> | undefined> {
  const product = await findProduct(slug);
  const variant = product?.variants.find(({ id }) => id === variantId);
  return (
    product &&
    variant && {
      variantId,
      name: `${product.name}, ${variant.name}`,
      unitPrice: variant.price,
      quantity,
      total: cents(variant.price * quantity),
    }
  );
}
