import type { Metadata } from "next";
import { SizeFinder } from "@/catalog/size-guide/size-finder";
import { sizes } from "@/catalog/size-guide/sizes";

export const metadata: Metadata = {
  title: "Size guide",
};

export default function SizeGuidePage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Size guide</h1>
      <div className="mt-8 max-w-60">
        <SizeFinder sizes={sizes} />
      </div>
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
