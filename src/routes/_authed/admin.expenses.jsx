import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ExpenseForm from "@/components/admin/ExpenseForm";
import ExpenseList from "@/components/admin/ExpenseList";
import ExpenseTotals from "@/components/admin/ExpenseTotals";
import ListState from "@/components/admin/ListState";
import LoadMore from "@/components/admin/LoadMore";
import PageTitle from "@/components/admin/PageTitle";
import YearSelect from "@/components/admin/YearSelect";
import { useEntityPages } from "@/hooks/use-entity-pages";
import { today } from "@/lib/billing";
import { yearQuery } from "@/lib/income";

export const Route = createFileRoute("/_authed/admin/expenses")({
  head: () => ({ meta: [{ title: "Expenses — Parenti Digital" }] }),
  component: ExpensesPage,
});

function ExpensesPage() {
  const queryClient = useQueryClient();
  const [year, setYear] = useState(Number(today().slice(0, 4)));
  const [editing, setEditing] = useState(null);
  const { query, items } = useEntityPages(["expenses", "list", year], (page) =>
    base44.entities.Expense.filter(yearQuery(year), { sort: "-date", ...page }),
  );
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["expenses"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  };

  return (
    <>
      <PageTitle title="Expenses">
        <YearSelect value={year} onChange={setYear} />
        <Button className="h-[40px] font-bold" onClick={() => setEditing({})}>
          Add expense
        </Button>
      </PageTitle>
      <ExpenseTotals year={year} />
      <ListState query={query} empty={items.length === 0 ? `No expenses recorded for ${year}.` : null}>
        <ExpenseList expenses={items} onEdit={setEditing} onChanged={refresh} />
        <LoadMore query={query} />
      </ListState>
      {editing ? (
        <ExpenseForm
          expense={editing}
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