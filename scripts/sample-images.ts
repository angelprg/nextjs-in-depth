// Draws a simple picture for each colour of each product, and uploads it. Products that
// already have pictures are left alone. Runs as part of `pnpm api:sample-data`.
import sharp from "sharp";
import { API, logInAsStaff } from "./staff.ts";

interface Product {
  id: string;
  category: { slug: string } | null;
  variants: { name: string }[];
}

const COLOURS: Record<string, string> = {
  Navy: "#2b3a55",
  Sand: "#d3bf9b",
  Olive: "#6b7046",
  Black: "#2a2a2a",
  White: "#fbfbf9",
};

const NECK = "M300 240 L370 210 Q400 250 430 210 L500 240";
const OUTLINES: Record<string, string> = {
  shirts: `${NECK} L620 380 L560 440 L510 390 L510 760 L290 760 L290 390 L240 440 L180 380 Z`,
  knitwear: `${NECK} L590 320 L620 660 L540 660 L510 400 L510 760 L290 760 L290 400 L260 660 L180 660 L210 320 Z`,
  jackets: `${NECK} L590 320 L620 700 L540 700 L520 400 L520 820 L405 820 L400 290 L395 820 L280 820 L280 400 L260 700 L180 700 L210 320 Z`,
  dresses: "M340 200 L370 200 Q400 260 430 200 L460 200 L480 420 L580 820 L220 820 L320 420 Z",
  trousers: "M300 200 L500 200 L540 820 L430 820 L400 400 L370 820 L260 820 Z",
};

const draw = (outline: string, colour: string) =>
  sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="2000" viewBox="0 0 800 1000">
      <rect width="800" height="1000" fill="#ecebe5"/>
      <path d="${outline}" fill="${colour}" stroke="#00000033" stroke-width="4" stroke-linejoin="round"/>
    </svg>`),
  )
    .jpeg({ quality: 90 })
    .toBuffer();

const call = await logInAsStaff();
let count = 0;

async function addImage(product: Product, colour: string) {
  const outline = OUTLINES[product.category?.slug ?? ""] ?? OUTLINES.shirts ?? "";
  const file = await draw(outline, COLOURS[colour] ?? "#888888");

  // Ask for permission, send the file straight to the storage, and tell the API about it.
  const upload = await call<{ image_id: string; url: string; fields: Record<string, string> }>(
    "POST",
    `/products/${product.id}/images/uploads`,
    { format: "image/jpeg" },
  );
  const form = new FormData();
  for (const [name, value] of Object.entries(upload.fields)) form.set(name, value);
  form.set("file", new Blob([new Uint8Array(file)]));
  const stored = await fetch(upload.url, { method: "POST", body: form });
  if (!stored.ok) throw new Error(`Upload: ${String(stored.status)} ${await stored.text()}`);

  await call("PUT", `/products/${product.id}/images/${upload.image_id}`);
  count += 1;
}

let cursor: string | null = null;
do {
  const query: string = cursor ? `&cursor=${encodeURIComponent(cursor)}` : "";
  const list = await fetch(`${API}/products?limit=20${query}`);
  const page = (await list.json()) as { items: Product[]; next_cursor: string | null };

  await Promise.all(
    page.items.map(async (product) => {
      const answer = await fetch(`${API}/products/${product.id}/images`);
      if (((await answer.json()) as unknown[]).length > 0) return;

      const colours = new Set(product.variants.map(({ name }) => name.split(" / ")[0] ?? ""));
      // One after the other, so that the first colour is also the first image.
      for (const colour of colours) await addImage(product, colour);
    }),
  );
  cursor = page.next_cursor;
} while (cursor);

console.log(`Added ${String(count)} images.`);
