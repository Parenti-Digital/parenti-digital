import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import BillingForm from "@/components/admin/BillingForm";
import BillingList from "@/components/admin/BillingList";
import ListState from "@/components/admin/ListState";
import LoadMore from "@/components/admin/LoadMore";
import PageTitle from "@/components/admin/PageTitle";
import { useEntityPages } from "@/hooks/use-entity-pages";
import { overdueQuery } from "@/lib/billing";

const filters = {
  all: { label: "All", query: () => ({}) },
  quote: { label: "Quotes", query: () => ({ type: "quote" }) },
  invoice: { label: "Invoices", query: () => ({ type: "invoice" }) },
  overdue: { label: "Overdue", query: overdueQuery },
};

export const Route = createFileRoute("/_authed/admin/billing")({
  validateSearch: (search) => (filters[search.show] ? { show: search.show } : {}),
  head: () => ({ meta: [{ title: "Quotes & Invoices — Parenti Digital" }] }),
  component: BillingPage,
});

function BillingPage() {
  const queryClient = useQueryClient();
  const navigate = Route.useNavigate();
  const { show = "all" } = Route.useSearch();
  const [newType, setNewType] = useState(null);
  const { query, items } = useEntityPages(["billing", show], (page) =>
    base44.entities.BillingDocument.filter(filters[show].query(), { sort: "-created_date", ...page }),
  );

  return (
    <>
      <PageTitle title="Quotes & invoices">
        <Button className="font-bold" onClick={() => setNewType("quote")}>
          New quote
        </Button>
        <Button className="font-bold" onClick={() => setNewType("invoice")}>
          New invoice
        </Button>
      </PageTitle>
      <div className="mb-6 flex flex-wrap gap-2">
        {Object.entries(filters).map(([value, { label }]) => (
          <Button
            key={value}
            size="sm"
            variant={show === value ? "secondary" : "ghost"}
            aria-pressed={show === value}
            onClick={() => navigate({ search: value === "all" ? {} : { show: value } })}
          >
            {label}
          </Button>
        ))}
      </div>
      <ListState
        query={query}
        empty={
          items.length === 0
            ? show === "overdue"
              ? "No overdue invoices."
              : "Quotes and invoices you create appear here."
            : null
        }
      >
        <BillingList docs={items} />
        <LoadMore query={query} />
      </ListState>
      {newType ? (
        <BillingForm
          doc={{ type: newType }}
          onClose={() => setNewType(null)}
          onSaved={() => {
            queryClient.invalidateQueries();
            setNewType(null);
          }}
        />
      ) : null}
    </>
  );
}