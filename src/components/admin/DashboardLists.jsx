import DashboardList from "@/components/admin/DashboardList";
import { daysOverdue, formatDate, money, today } from "@/lib/billing";

const clientName = (record) => record.organization || record.client_name;

export default function DashboardLists({ data }) {
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-3 lg:items-start">
      <DashboardList
        title="Overdue invoices"
        empty="Nothing is overdue."
        rows={data.overdueList.map((doc) => ({
          id: doc.id,
          title: `${clientName(doc)} · ${money(doc.total)}`,
          detail: `${doc.number}, ${daysOverdue(doc)} ${daysOverdue(doc) === 1 ? "day" : "days"} late`,
          alert: true,
          link: { to: "/admin/billing", search: { show: "overdue" } },
        }))}
      />
      <DashboardList
        title="Project deadlines"
        empty="No open project has a deadline."
        rows={data.deadlines.map((project) => ({
          id: project.id,
          title: project.name,
          detail: `${project.due_date < today() ? "Late, was due" : "Due"} ${formatDate(project.due_date)}`,
          alert: project.due_date < today(),
          link: { to: "/admin/projects/$projectId", params: { projectId: project.id } },
        }))}
      />
      <DashboardList
        title="Next recurring invoices"
        empty="No recurring invoices are active."
        rows={data.upcoming.map((schedule) => ({
          id: schedule.id,
          title: `${clientName(schedule)} · ${money(schedule.total)}`,
          detail: formatDate(schedule.next_date),
          link: { to: "/admin/recurring" },
        }))}
      />
    </div>
  );
}