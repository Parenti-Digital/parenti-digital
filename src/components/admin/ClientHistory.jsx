import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import BillingList from "@/components/admin/BillingList";
import ContractList from "@/components/admin/ContractList";
import ListState from "@/components/admin/ListState";
import LoadMore from "@/components/admin/LoadMore";
import ProjectList from "@/components/admin/ProjectList";
import StatCard from "@/components/admin/StatCard";
import { useEntityPages } from "@/hooks/use-entity-pages";
import { money } from "@/lib/billing";

function Section({ title, pages, empty, children }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 font-display text-lg font-bold">{title}</h2>
      <ListState query={pages.query} empty={pages.items.length === 0 ? empty : null}>
        {children}
        <LoadMore query={pages.query} />
      </ListState>
    </section>
  );
}

export default function ClientHistory({ clientId }) {
  const filter = { client_id: clientId };
  const totals = useQuery({
    queryKey: ["clients", clientId, "totals"],
    queryFn: async () => {
      const { rows } = await base44.entities.BillingDocument.aggregate({
        query: { ...filter, type: "invoice" },
        groupBy: "status",
        sum: ["total"],
      });
      return Object.fromEntries(rows.map((row) => [row.status, row.sum_total]));
    },
  });
  const pages = (entity) => (page) =>
    base44.entities[entity].filter(filter, { sort: "-created_date", ...page });
  const projects = useEntityPages(["projects", "client", clientId], pages("Project"));
  const billing = useEntityPages(["billing", "client", clientId], pages("BillingDocument"));
  const contracts = useEntityPages(["contracts", "client", clientId], pages("Contract"));
  const amount = (status) => (totals.data ? money(totals.data[status]) : "...");

  return (
    <>
      <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2">
        <StatCard label="Invoices paid" value={amount("paid")} />
        <StatCard label="Waiting to be paid" value={amount("sent")} />
      </div>
      <Section title="Projects" pages={projects} empty="No projects yet.">
        <ProjectList projects={projects.items} />
      </Section>
      <Section title="Quotes and invoices" pages={billing} empty="No quotes or invoices yet.">
        <BillingList docs={billing.items} />
      </Section>
      <Section title="Contracts" pages={contracts} empty="No contracts yet.">
        <ContractList contracts={contracts.items} />
      </Section>
    </>
  );
}