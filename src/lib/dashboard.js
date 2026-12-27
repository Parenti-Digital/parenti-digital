import { base44 } from "@/api/base44Client";
import { overdueQuery, today } from "@/lib/billing";
import { openStatuses } from "@/lib/projects";

async function sum(entity, query, field) {
  const { rows } = await base44.entities[entity].aggregate({ query, sum: [field] });
  return { count: rows[0]?.count ?? 0, total: rows[0]?.[`sum_${field}`] ?? 0 };
}

const between = (start, end) => ({ date: { $gte: start, $lte: end } });

export async function loadDashboard() {
  const date = today();
  const year = between(`${date.slice(0, 4)}-01-01`, `${date.slice(0, 4)}-12-31`);
  const month = between(`${date.slice(0, 7)}-01`, `${date.slice(0, 7)}-31`);
  const { ServiceRequest, BillingDocument, Contract, Project, RecurringInvoice, InvoicePayment } =
    base44.entities;

  const [
    newRequests,
    openQuotes,
    draftInvoices,
    unpaid,
    overdue,
    waitingContracts,
    openProjects,
    reviewPayments,
    incomeMonth,
    incomeYear,
    expensesMonth,
    expensesYear,
    overdueList,
    deadlines,
    upcoming,
  ] = await Promise.all([
    ServiceRequest.count({ status: "new" }),
    BillingDocument.count({ type: "quote", status: "sent" }),
    BillingDocument.count({ type: "invoice", status: "draft" }),
    sum("BillingDocument", { type: "invoice", status: "sent" }, "total"),
    sum("BillingDocument", overdueQuery(), "total"),
    Contract.count({ status: "sent" }),
    Project.count({ status: { $in: openStatuses } }),
    InvoicePayment.count({ status: "review" }),
    sum("IncomeEntry", month, "amount"),
    sum("IncomeEntry", year, "amount"),
    sum("Expense", month, "amount"),
    sum("Expense", year, "amount"),
    BillingDocument.filter(overdueQuery(), { sort: "due_date", limit: 5 }),
    Project.filter(
      { status: { $in: openStatuses }, due_date: { $gt: "" } },
      { sort: "due_date", limit: 5 },
    ),
    RecurringInvoice.filter({ status: "active" }, { sort: "next_date", limit: 5 }),
  ]);

  return {
    newRequests,
    openQuotes,
    draftInvoices,
    unpaid,
    overdue,
    waitingContracts,
    openProjects,
    reviewPayments,
    incomeMonth: incomeMonth.total,
    incomeYear: incomeYear.total,
    expensesMonth: expensesMonth.total,
    expensesYear: expensesYear.total,
    overdueList: overdueList.items,
    deadlines: deadlines.items,
    upcoming: upcoming.items,
  };
}