export interface Size {
  name: string;
  /** Chest measurements in centimetres, both included. */
  from: number;
  to: number;
}

export const sizes: Size[] = [
  { name: "S", from: 88, to: 95 },
  { name: "M", from: 96, to: 103 },
  { name: "L", from: 104, to: 111 },
  { name: "XL", from: 112, to: 119 },
];

/** The size for a chest measurement, or `undefined` if we have none that fits. */
export function findSize(sizes: Size[], chest: number): Size | undefined {
  const smallest = sizes[0];
  if (!smallest || chest < smallest.from) return undefined;

  // Between two sizes, such as 95.5, the larger one is the comfortable choice.
  return sizes.find((size) => chest <= size.to);
}
