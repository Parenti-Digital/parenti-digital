import { formatDate, lineTotal, money } from "@/lib/billing";

export default function InvoiceSummary({ invoice }) {
  return (
    <>
      <p className="text-sm text-muted-foreground">
        For {invoice.client_name}
        {invoice.due_date ? ` · Due ${formatDate(invoice.due_date)}` : ""}
      </p>
      <ul className="mt-6 divide-y divide-border border-y border-border">
        {invoice.items.map((item, index) => (
          <li key={index} className="flex justify-between gap-4 py-4 text-[15px]">
            <span>
              {item.description}
              {item.quantity !== 1 ? (
                <span className="text-muted-foreground">
                  {" "}
                  ({item.quantity} × {money(item.unit_price)})
                </span>
              ) : null}
            </span>
            <span className="shrink-0">{money(lineTotal(item))}</span>
          </li>
        ))}
      </ul>
      <p className="mt-5 flex justify-between font-display text-2xl font-extrabold">
        <span>Total</span>
        <span>{money(invoice.total)}</span>
      </p>
    </>
  );
}