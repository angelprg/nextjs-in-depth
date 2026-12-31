/** `dialog` is the content of the folder `@dialog`: nothing, or a picture above the page. */
export default function ProductLayout({ children, dialog }: LayoutProps<"/products/[slug]">) {
  return (
    <>
      {children}
      {dialog}
    </>
  );
}
