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
