import { useQuery } from "@tanstack/react-query";
import StatCard from "@/components/admin/StatCard";
import { money } from "@/lib/billing";
import { expenseCategoryTotals } from "@/lib/expenses";
import { incomeSummary } from "@/lib/income";

export default function ExpenseTotals({ year }) {
  const categories = useQuery({
    queryKey: ["expenses", "categories", year],
    queryFn: () => expenseCategoryTotals(year),
  });
  const income = useQuery({
    queryKey: ["income", "summary", year],
    queryFn: () => incomeSummary(year),
  });
  const spent = categories.data?.reduce((sum, row) => sum + row.sum_amount, 0);
  const ready = categories.data && income.data;

  return (
    <div className="mb-8">
      <div className="grid gap-px border border-border bg-border sm:grid-cols-3">
        <StatCard label={`Income in ${year}`} value={income.data ? money(income.data.total) : "..."} />
        <StatCard label={`Expenses in ${year}`} value={categories.data ? money(spent) : "..."} />
        <StatCard label="Profit after expenses" value={ready ? money(income.data.total - spent) : "..."} detail="Before taxes" />
      </div>
      {categories.data?.length ? (
        <dl className="mt-6 grid gap-x-10 gap-y-2 text-sm sm:grid-cols-2">
          {categories.data.map((row) => (
            <div key={row.category} className="flex justify-between gap-4 border-b border-border pb-2">
              <dt className="text-muted-foreground">{row.category}</dt>
              <dd className="font-semibold">{money(row.sum_amount)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}