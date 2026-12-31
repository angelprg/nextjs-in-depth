import type { Metadata } from "next";

import { SizeFinder } from "./size-finder";
import { sizes } from "./sizes";

export const metadata: Metadata = {
  title: "Size guide",
};

export default function SizeGuidePage() {
  return (
    <>
      <h1>Size guide</h1>
      <p>Measure around the widest part of your chest.</p>
      <SizeFinder sizes={sizes} />
      <table>
        <thead>
          <tr>
            <th scope="col">Size</th>
            <th scope="col">Chest</th>
          </tr>
        </thead>
        <tbody>
          {sizes.map((size) => (
            <tr key={size.name}>
              <th scope="row">{size.name}</th>
              <td>
                {size.from} to {size.to} cm
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
