import type { OrderStatus as Status } from "@/shared/shop-api/generated";

/**
 * `satisfies` checks that every status is here, and that none is invented. If the shop API
 * gets a new one, this file does not compile until somebody has decided what to say.
 */
const STATUS = {
  pending: {
    label: "Waiting for the shop",
    meaning: "We have your order, and check it now. The pieces are reserved for you.",
    look: "border-muted text-ink",
  },
  confirmed: {
    label: "Confirmed",
    meaning: "The shop has accepted your order.",
    look: "border-accent text-accent",
  },
  cancelled: {
    label: "Cancelled",
    meaning: "The shop could not accept your order. You do not have to pay anything.",
    look: "border-danger text-danger",
  },
} satisfies Record<Status, { label: string; meaning: string; look: string }>;

export function StatusLabel({ status }: { status: Status }) {
  const { label, look } = STATUS[status];
  return <span className={`rounded border px-2 py-1 text-sm ${look}`}>{label}</span>;
}

export function StatusDetails({ status }: { status: Status }) {
  return (
    <div className="space-y-3">
      <StatusLabel status={status} />
      <p>{STATUS[status].meaning}</p>
    </div>
  );
}
