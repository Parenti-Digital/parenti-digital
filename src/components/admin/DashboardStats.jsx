import { Link } from "@tanstack/react-router";
import StatCard from "@/components/admin/StatCard";
import { money } from "@/lib/billing";

const invoices = (count) => `${count} ${count === 1 ? "invoice" : "invoices"}`;
const grid = "grid gap-px border border-border bg-border sm:grid-cols-2";

export default function DashboardStats({ data }) {
  return (
    <>
      {data.reviewPayments ? (
        <Link to="/admin/payments" className="mb-6 block border border-yellow-400/50 px-4 py-3 text-sm text-yellow-400">
          {data.reviewPayments} online {data.reviewPayments === 1 ? "payment needs" : "payments need"} your review.
        </Link>
      ) : null}
      <h2 className="mb-3 font-display text-lg font-bold">Money</h2>
      <div className={`${grid} lg:grid-cols-4`}>
        <StatCard label="Income this month" value={money(data.incomeMonth)} detail={`${money(data.incomeYear)} this year`} to="/admin/income" />
        <StatCard label="Expenses this month" value={money(data.expensesMonth)} detail={`${money(data.expensesYear)} this year`} to="/admin/expenses" />
        <StatCard label="Profit this year" value={money(data.incomeYear - data.expensesYear)} detail="Before taxes" to="/admin/income" />
        <StatCard label="Waiting to be paid" value={money(data.unpaid.total)} detail={invoices(data.unpaid.count)} to="/admin/billing" search={{ show: "invoice" }} />
      </div>
      <h2 className="mb-3 mt-8 font-display text-lg font-bold">Work</h2>
      <div className={`${grid} lg:grid-cols-3`}>
        <StatCard label="Overdue" value={money(data.overdue.total)} detail={invoices(data.overdue.count)} alert={data.overdue.count > 0} to="/admin/billing" search={{ show: "overdue" }} />
        <StatCard label="New requests" value={data.newRequests} alert={data.newRequests > 0} to="/admin/requests" />
        <StatCard label="Quotes waiting for an answer" value={data.openQuotes} to="/admin/billing" search={{ show: "quote" }} />
        <StatCard label="Contracts waiting for a signature" value={data.waitingContracts} to="/admin/contracts" />
        <StatCard label="Open projects" value={data.openProjects} to="/admin/projects" />
        <StatCard label="Invoices not sent" value={data.draftInvoices} to="/admin/billing" search={{ show: "invoice" }} />
      </div>
    </>
  );
}