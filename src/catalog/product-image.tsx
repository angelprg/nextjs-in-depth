import Image, { type ImageProps } from "next/image";

interface Props extends Pick<ImageProps, "alt" | "loading" | "fetchPriority"> {
  address: string | undefined;
  /** How wide the picture is on the page. The browser chooses a file before it knows the CSS. */
  sizes: string;
}

/** A picture of a product. All of them have the same shape, no matter what was uploaded. */
export function ProductImage({ address, alt, ...rest }: Props) {
  const shape = "aspect-4/5 w-full rounded bg-line object-cover";
  if (!address) return <div className={shape} />;

  // Width and height are only a ratio here. They reserve the space before the file arrives.
  return <Image src={address} alt={alt} width={800} height={1000} className={shape} {...rest} />;
}
