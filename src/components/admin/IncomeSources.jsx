import { useQuery } from "@tanstack/react-query";
import ListState from "@/components/admin/ListState";
import { money } from "@/lib/billing";
import { incomeSources } from "@/lib/income";

export default function IncomeSources({ year, total }) {
  const query = useQuery({
    queryKey: ["income", "sources", year],
    queryFn: () => incomeSources(year),
  });

  return (
    <section className="border border-border bg-card/40 p-5 lg:p-6">
      <h2 className="font-display text-lg font-bold">Income by client</h2>
      <ListState
        query={query}
        empty={query.data?.length === 0 ? `No income recorded for ${year}.` : null}
      >
        <ul className="mt-5 max-h-[420px] space-y-4 overflow-y-auto pr-2">
          {query.data?.map((source) => {
            const share = total > 0 ? Math.max(0, (source.sum_amount / total) * 100) : 0;
            return (
              <li key={source.client}>
                <div className="flex justify-between gap-4 text-sm">
                  <span className="font-semibold">{source.client}</span>
                  <span className="shrink-0">
                    {money(source.sum_amount)}{" "}
                    <span className="text-muted-foreground">({share.toFixed(1)}%)</span>
                  </span>
                </div>
                <div className="mt-2 h-1.5 bg-secondary" aria-hidden="true">
                  <div className="h-full bg-primary" style={{ width: `${Math.min(share, 100)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </ListState>
    </section>
  );
}