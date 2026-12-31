import { Button } from "@/shared/ui/button";

interface Props {
  name: string;
  quantity: number;
  action: (quantity: number) => Promise<void>;
}

export function QuantityControl({ name, quantity, action }: Props) {
  const button = (label: string, text: string, value: number) => (
    <Button
      type="submit"
      look="secondary"
      aria-label={`${label}: ${name}`}
      formAction={() => action(value)}
    >
      {text}
    </Button>
  );

  return (
    <form className="flex items-center gap-3">
      {button("One less", "−", quantity - 1)}
      <span>{quantity}</span>
      {button("One more", "+", quantity + 1)}
      {button("Remove", "Remove", 0)}
    </form>
  );
}
