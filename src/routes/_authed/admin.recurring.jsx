import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ListState from "@/components/admin/ListState";
import LoadMore from "@/components/admin/LoadMore";
import PageTitle from "@/components/admin/PageTitle";
import RecurringForm from "@/components/admin/RecurringForm";
import RecurringRow from "@/components/admin/RecurringRow";
import { useEntityPages } from "@/hooks/use-entity-pages";

export const Route = createFileRoute("/_authed/admin/recurring")({
  head: () => ({ meta: [{ title: "Recurring Invoices — Parenti Digital" }] }),
  component: RecurringPage,
});

function RecurringPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const { query, items } = useEntityPages(["recurring"], (page) =>
    base44.entities.RecurringInvoice.list({ sort: "next_date", ...page }),
  );
  const refresh = () => queryClient.invalidateQueries();

  return (
    <>
      <PageTitle title="Recurring invoices">
        <Button className="font-bold" onClick={() => setEditing({})}>
          New recurring invoice
        </Button>
      </PageTitle>
      <ListState
        query={query}
        empty={items.length === 0 ? "Set up monthly website plans and other repeat work here." : null}
      >
        <ul className="grid gap-px border border-border bg-border">
          {items.map((schedule) => (
            <RecurringRow key={schedule.id} schedule={schedule} onEdit={setEditing} onChanged={refresh} />
          ))}
        </ul>
        <LoadMore query={query} />
      </ListState>
      {editing ? (
        <RecurringForm
          schedule={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            refresh();
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}