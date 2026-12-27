import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import DashboardLists from "@/components/admin/DashboardLists";
import DashboardStats from "@/components/admin/DashboardStats";
import ListState from "@/components/admin/ListState";
import PageTitle from "@/components/admin/PageTitle";
import { loadDashboard } from "@/lib/dashboard";

export const Route = createFileRoute("/_authed/admin/")({
  head: () => ({ meta: [{ title: "Dashboard — Parenti Digital" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  // Clients sign and pay from outside the portal, so this always loads fresh numbers.
  const query = useQuery({ queryKey: ["dashboard"], queryFn: loadDashboard, staleTime: 0 });

  return (
    <>
      <PageTitle title="Dashboard" />
      <ListState query={query}>
        {query.data ? (
          <>
            <DashboardStats data={query.data} />
            <DashboardLists data={query.data} />
          </>
        ) : null}
      </ListState>
    </>
  );
}