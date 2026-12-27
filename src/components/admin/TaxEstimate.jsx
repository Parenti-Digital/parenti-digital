import { useQuery } from "@tanstack/react-query";
import ListState from "@/components/admin/ListState";
import TaxEstimateCard from "@/components/admin/TaxEstimateCard";
import { expenseTotal } from "@/lib/expenses";
import { getTaxSettings } from "@/lib/taxes";

export default function TaxEstimate({ year, income }) {
  const query = useQuery({
    queryKey: ["tax-settings", year],
    queryFn: () => getTaxSettings(year),
  });
  const expenses = useQuery({
    queryKey: ["expenses", "total", year],
    queryFn: () => expenseTotal(year),
  });

  return (
    <section className="border border-border bg-card/40 p-5 lg:p-6">
      <h2 className="font-display text-lg font-bold">Estimated taxes for {year}</h2>
      <ListState query={query.data ? expenses : query}>
        {query.data && expenses.isSuccess ? (
          <TaxEstimateCard key={year} settings={query.data} income={income} loggedExpenses={expenses.data} />
        ) : null}
      </ListState>
    </section>
  );
}