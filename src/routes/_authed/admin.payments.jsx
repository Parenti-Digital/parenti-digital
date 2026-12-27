import { createFileRoute } from "@tanstack/react-router";
import { useInfiniteQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ListState from "@/components/admin/ListState";
import { formatDate, money } from "@/lib/billing";

export const Route = createFileRoute("/_authed/admin/payments")({
  head: () => ({ meta: [{ title: "Payments — Parenti Digital" }] }),
  component: PaymentsPage,
});

function PaymentsPage() {
  const query = useInfiniteQuery({
    queryKey: ["invoice-payments"],
    initialPageParam: undefined,
    queryFn: ({ pageParam }) =>
      base44.entities.InvoicePayment.filter(
        { status: { $in: ["paid", "review"] } },
        { sort: "-paid_date", limit: 50, ...(pageParam ? { cursor: pageParam } : {}) },
      ),
    getNextPageParam: (page) => (page.has_more ? page.next_cursor : undefined),
  });
  const payments = query.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <>
      <h1 className="mb-6 font-display text-2xl font-extrabold tracking-[-0.02em]">
        Online payments
      </h1>
      <ListState
        query={query}
        empty={payments.length === 0 ? "Payments made through your invoice links appear here." : null}
      >
        <ul className="grid gap-px border border-border bg-border">
          {payments.map((payment) => (
            <li key={payment.id} className="bg-background p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-bold">
                    {payment.invoice_number} · {payment.client}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatDate(payment.paid_date)} · {payment.buyer_email}
                  </p>
                </div>
                <p className="font-display text-lg font-bold">{money(payment.amount / 100)}</p>
              </div>
              {payment.status === "review" ? (
                <p className="mt-3 text-sm text-yellow-400">
                  Needs review: this invoice was already paid, changed or deleted when the payment
                  arrived. It is not in your income yet. Refund it, or add it on the Income page.
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        {query.hasNextPage ? (
          <Button
            variant="outline"
            className="mt-6"
            disabled={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            Load more
          </Button>
        ) : null}
      </ListState>
    </>
  );
}