import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import BillingForm from "@/components/admin/BillingForm";
import BillingList from "@/components/admin/BillingList";
import ListState from "@/components/admin/ListState";
import LoadMore from "@/components/admin/LoadMore";
import StatCard from "@/components/admin/StatCard";
import { useEntityPages } from "@/hooks/use-entity-pages";
import { money } from "@/lib/billing";
import { clientDetails } from "@/lib/clients";

export default function ProjectBilling({ project }) {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const filter = { project_id: project.id, type: "invoice" };
  const totals = useQuery({
    queryKey: ["projects", project.id, "totals"],
    queryFn: async () => {
      const { rows } = await base44.entities.BillingDocument.aggregate({
        query: filter,
        groupBy: "status",
        sum: ["total"],
      });
      return {
        billed: rows.reduce((sum, row) => sum + row.sum_total, 0),
        paid: rows.find((row) => row.status === "paid")?.sum_total ?? 0,
      };
    },
  });
  const { query, items } = useEntityPages(["billing", "project", project.id], (page) =>
    base44.entities.BillingDocument.filter(filter, { sort: "-created_date", ...page }),
  );
  const value = project.value ?? 0;
  const left = (amount) => Math.max(0, Math.round((value - amount) * 100) / 100);
  const show = (amount) => (totals.data ? money(amount) : "...");
  const toInvoice = left(totals.data?.billed ?? 0);

  return (
    <section className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-lg font-bold">Billing</h2>
        <Button className="font-bold" disabled={!totals.data} onClick={() => setAdding(true)}>
          New invoice
        </Button>
      </div>
      <div className="mb-6 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Project price" value={money(value)} />
        <StatCard label="Paid" value={show(totals.data?.paid)} />
        <StatCard label="Balance left" value={show(left(totals.data?.paid ?? 0))} />
        <StatCard label="Not invoiced yet" value={show(toInvoice)} />
      </div>
      <ListState
        query={query}
        empty={items.length === 0 ? "No invoices yet. Start with a deposit, then invoice the rest later." : null}
      >
        <BillingList docs={items} />
        <LoadMore query={query} />
      </ListState>
      {adding ? (
        <BillingForm
          doc={{
            ...clientDetails(project),
            type: "invoice",
            project_id: project.id,
            items: [{ description: project.name, quantity: "1", unit_price: toInvoice || "" }],
          }}
          onClose={() => setAdding(false)}
          onSaved={() => {
            queryClient.invalidateQueries();
            setAdding(false);
          }}
        />
      ) : null}
    </section>
  );
}