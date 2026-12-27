import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ClientForm from "@/components/admin/ClientForm";
import ListState from "@/components/admin/ListState";
import LoadMore from "@/components/admin/LoadMore";
import PageTitle from "@/components/admin/PageTitle";
import { useEntityPages } from "@/hooks/use-entity-pages";

export const Route = createFileRoute("/_authed/admin/clients/")({
  head: () => ({ meta: [{ title: "Clients — Parenti Digital" }] }),
  component: ClientsPage,
});

function ClientsPage() {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const { query, items } = useEntityPages(["clients", "list"], (page) =>
    base44.entities.Client.list({ sort: "name", ...page }),
  );

  return (
    <>
      <PageTitle title="Clients">
        <Button className="font-bold" onClick={() => setAdding(true)}>
          New client
        </Button>
      </PageTitle>
      <ListState
        query={query}
        empty={
          items.length === 0
            ? "Add a client here, or create a quote, invoice or contract and the client is added for you."
            : null
        }
      >
        <ul className="grid gap-px border border-border bg-border">
          {items.map((client) => (
            <li key={client.id}>
              <Link
                to="/admin/clients/$clientId"
                params={{ clientId: client.id }}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 bg-background p-5 transition-colors hover:bg-card"
              >
                <span className="font-bold">
                  {client.name}
                  {client.organization ? (
                    <span className="text-muted-foreground"> · {client.organization}</span>
                  ) : null}
                </span>
                <span className="text-sm text-muted-foreground">
                  {[client.email, client.phone].filter(Boolean).join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <LoadMore query={query} />
      </ListState>
      {adding ? (
        <ClientForm
          client={{}}
          onClose={() => setAdding(false)}
          onSaved={() => {
            queryClient.invalidateQueries({ queryKey: ["clients"] });
            setAdding(false);
          }}
        />
      ) : null}
    </>
  );
}