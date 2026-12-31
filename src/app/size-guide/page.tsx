import type { Metadata } from "next";

import { SizeFinder } from "./size-finder";
import { sizes } from "./sizes";

export const metadata: Metadata = {
  title: "Size guide",
};

export default function SizeGuidePage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Size guide</h1>
      <p className="mt-4 text-muted">Measure around the widest part of your chest.</p>
      <SizeFinder sizes={sizes} />
      <table className="mt-8 w-full max-w-md text-left">
        <thead className="text-sm text-muted">
          <tr>
            <th scope="col" className="py-2">
              Size
            </th>
            <th scope="col" className="py-2">
              Chest
            </th>
          </tr>
        </thead>
        <tbody>
          {sizes.map((size) => (
            <tr key={size.name} className="border-t border-line">
              <th scope="row" className="py-3 font-medium">
                {size.name}
              </th>
              <td className="py-3 tabular-nums">
                {size.from} to {size.to} cm
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
