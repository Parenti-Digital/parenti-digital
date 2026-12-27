import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import BillingForm from "@/components/admin/BillingForm";
import BillingRow from "@/components/admin/BillingRow";
import ListState from "@/components/admin/ListState";
import PaymentDialog from "@/components/admin/PaymentDialog";
import SendDialog from "@/components/admin/SendDialog";

export const Route = createFileRoute("/_authed/admin/billing")({
  head: () => ({ meta: [{ title: "Quotes & Invoices — Parenti Digital" }] }),
  component: BillingPage,
});

const filters = [
  { value: "all", label: "All" },
  { value: "quote", label: "Quotes" },
  { value: "invoice", label: "Invoices" },
];
const dialogs = { edit: BillingForm, send: SendDialog, pay: PaymentDialog };

function BillingPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [dialog, setDialog] = useState(null);
  const query = useInfiniteQuery({
    queryKey: ["billing", filter],
    initialPageParam: undefined,
    queryFn: ({ pageParam }) =>
      base44.entities.BillingDocument.filter(filter === "all" ? {} : { type: filter }, {
        sort: "-created_date",
        limit: 50,
        ...(pageParam ? { cursor: pageParam } : {}),
      }),
    getNextPageParam: (page) => (page.has_more ? page.next_cursor : undefined),
  });
  const docs = query.data?.pages.flatMap((page) => page.items) ?? [];

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["billing"] });
    queryClient.invalidateQueries({ queryKey: ["income"] });
  };
  const open = (kind, doc) => setDialog({ kind, doc });
  const close = () => setDialog(null);
  const saved = () => {
    refresh();
    close();
  };
  const ActiveDialog = dialog ? dialogs[dialog.kind] : null;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em]">
          Quotes & invoices
        </h1>
        <div className="flex gap-3">
          <Button className="font-bold" onClick={() => open("edit", { type: "quote" })}>
            New quote
          </Button>
          <Button className="font-bold" onClick={() => open("edit", { type: "invoice" })}>
            New invoice
          </Button>
        </div>
      </div>
      <div className="flex gap-2">
        {filters.map(({ value, label }) => (
          <Button
            key={value}
            size="sm"
            variant={filter === value ? "secondary" : "ghost"}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </Button>
        ))}
      </div>
      <ListState query={query} empty={docs.length === 0 ? "Quotes and invoices you create appear here." : null}>
        <ul className="mt-6 grid gap-px border border-border bg-border">
          {docs.map((doc) => (
            <BillingRow key={doc.id} doc={doc} onAction={open} onChanged={refresh} />
          ))}
        </ul>
        {query.hasNextPage ? (
          <Button variant="outline" className="mt-6" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>
            Load more
          </Button>
        ) : null}
      </ListState>
      {ActiveDialog ? (
        <ActiveDialog
          {...{ [dialog.kind === "pay" ? "invoice" : "doc"]: dialog.doc }}
          onClose={close}
          onSaved={saved}
        />
      ) : null}
    </>
  );
}