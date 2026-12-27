import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ContractForm from "@/components/admin/ContractForm";
import ContractList from "@/components/admin/ContractList";
import ListState from "@/components/admin/ListState";
import LoadMore from "@/components/admin/LoadMore";
import PageTitle from "@/components/admin/PageTitle";
import { useEntityPages } from "@/hooks/use-entity-pages";

export const Route = createFileRoute("/_authed/admin/contracts")({
  head: () => ({ meta: [{ title: "Contracts — Parenti Digital" }] }),
  component: ContractsPage,
});

function ContractsPage() {
  const queryClient = useQueryClient();
  const [adding, setAdding] = useState(false);
  const { query, items } = useEntityPages(["contracts"], (page) =>
    base44.entities.Contract.list({ sort: "-created_date", ...page }),
  );

  return (
    <>
      <PageTitle title="Contracts">
        <Button className="font-bold" onClick={() => setAdding(true)}>
          New contract
        </Button>
      </PageTitle>
      <ListState
        query={query}
        empty={items.length === 0 ? "Create a contract from a quote, or start a blank one here." : null}
      >
        <ContractList contracts={items} />
        <LoadMore query={query} />
      </ListState>
      {adding ? (
        <ContractForm
          contract={{}}
          onClose={() => setAdding(false)}
          onSaved={() => {
            queryClient.invalidateQueries();
            setAdding(false);
          }}
        />
      ) : null}
    </>
  );
}