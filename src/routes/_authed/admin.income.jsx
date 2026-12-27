import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import IncomeForm from "@/components/admin/IncomeForm";
import IncomeSources from "@/components/admin/IncomeSources";
import IncomeTable from "@/components/admin/IncomeTable";
import ListState from "@/components/admin/ListState";
import TaxEstimate from "@/components/admin/TaxEstimate";
import { money, today } from "@/lib/billing";
import { downloadIncome, incomePage, incomeSummary } from "@/lib/income";

export const Route = createFileRoute("/_authed/admin/income")({
  head: () => ({ meta: [{ title: "Income — Parenti Digital" }] }),
  component: IncomePage,
});

function IncomePage() {
  const queryClient = useQueryClient();
  const currentYear = Number(today().slice(0, 4));
  const [year, setYear] = useState(currentYear);
  const [editing, setEditing] = useState(null);
  const summary = useQuery({
    queryKey: ["income", "summary", year],
    queryFn: () => incomeSummary(year),
  });
  const query = useInfiniteQuery({
    queryKey: ["income", "list", year],
    initialPageParam: undefined,
    queryFn: ({ pageParam }) => incomePage(year, pageParam),
    getNextPageParam: (page) => (page.has_more ? page.next_cursor : undefined),
  });
  const entries = query.data?.pages.flatMap((page) => page.items) ?? [];
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["income"] });

  const remove = useMutation({
    mutationFn: (id) => base44.entities.IncomeEntry.delete(id),
    onSuccess: refresh,
    onError: () => toast.error("Could not delete this entry."),
  });
  const download = useMutation({
    mutationFn: () => downloadIncome(year),
    onError: () => toast.error("Could not create the spreadsheet."),
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Income</h1>
          <select
            aria-label="Year"
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
            className="h-[40px] border border-border bg-background px-3 text-sm focus:border-primary focus:outline-none"
          >
            {Array.from({ length: 7 }, (_, i) => currentYear - i).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-3">
          <Button className="font-bold" onClick={() => setEditing({})}>
            Add income
          </Button>
          <Button variant="outline" disabled={download.isPending || entries.length === 0} onClick={() => download.mutate()}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Download spreadsheet
          </Button>
        </div>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">Received in {year}</p>
      <p className="font-display text-4xl font-extrabold">
        {summary.data ? money(summary.data.total) : summary.isError ? "Unavailable" : "..."}
      </p>
      {summary.data ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
          <IncomeSources year={year} total={summary.data.total} />
          <TaxEstimate year={year} income={summary.data.total} />
        </div>
      ) : null}
      <ListState
        query={query}
        empty={entries.length === 0 ? `No income recorded for ${year}. Paid invoices are added automatically.` : null}
      >
        <IncomeTable entries={entries} onEdit={setEditing} onDelete={(id) => remove.mutate(id)} />
        {query.hasNextPage ? (
          <Button variant="outline" className="mt-6" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>
            Load more
          </Button>
        ) : null}
      </ListState>
      {editing ? (
        <IncomeForm
          entry={editing}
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