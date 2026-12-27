import { useQuery } from "@tanstack/react-query";
import ListState from "@/components/admin/ListState";
import TaxEstimateCard from "@/components/admin/TaxEstimateCard";
import { getTaxSettings } from "@/lib/taxes";

export default function TaxEstimate({ year, income }) {
  const query = useQuery({
    queryKey: ["tax-settings", year],
    queryFn: () => getTaxSettings(year),
  });

  return (
    <section className="border border-border bg-card/40 p-5 lg:p-6">
      <h2 className="font-display text-lg font-bold">Estimated taxes for {year}</h2>
      <ListState query={query}>
        {query.data ? <TaxEstimateCard key={year} settings={query.data} income={income} /> : null}
      </ListState>
    </section>
  );
}