import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ContractForm from "@/components/admin/ContractForm";
import ContractRow from "@/components/admin/ContractRow";
import ListState from "@/components/admin/ListState";
import SendContractDialog from "@/components/admin/SendContractDialog";

export const Route = createFileRoute("/_authed/admin/contracts")({
  head: () => ({ meta: [{ title: "Contracts — Parenti Digital" }] }),
  component: ContractsPage,
});

const dialogs = { edit: ContractForm, send: SendContractDialog };

function ContractsPage() {
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState(null);
  const query = useInfiniteQuery({
    queryKey: ["contracts"],
    initialPageParam: undefined,
    queryFn: ({ pageParam }) =>
      base44.entities.Contract.list({
        sort: "-created_date",
        limit: 50,
        ...(pageParam ? { cursor: pageParam } : {}),
      }),
    getNextPageParam: (page) => (page.has_more ? page.next_cursor : undefined),
  });
  const contracts = query.data?.pages.flatMap((page) => page.items) ?? [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["contracts"] });
  const open = (kind, contract) => setDialog({ kind, contract });
  const ActiveDialog = dialog ? dialogs[dialog.kind] : null;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Contracts</h1>
        <Button className="font-bold" onClick={() => open("edit", {})}>
          New contract
        </Button>
      </div>
      <ListState query={query} empty={contracts.length === 0 ? "Contracts you create appear here." : null}>
        <ul className="grid gap-px border border-border bg-border">
          {contracts.map((contract) => (
            <ContractRow key={contract.id} contract={contract} onAction={open} onChanged={refresh} />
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
          contract={dialog.contract}
          onClose={() => setDialog(null)}
          onSaved={() => {
            refresh();
            setDialog(null);
          }}
        />
      ) : null}
    </>
  );
}