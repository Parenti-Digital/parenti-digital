import { base44 } from "@/api/base44Client";
import { yearQuery } from "@/lib/income";

export const expenseCategories = [
  "Equipment",
  "Software & subscriptions",
  "Contractors",
  "Advertising",
  "Travel",
  "Vehicle",
  "Meals",
  "Office supplies",
  "Insurance",
  "Professional services",
  "Fees",
  "Other",
];

export async function expenseTotal(year) {
  const { rows } = await base44.entities.Expense.aggregate({ query: yearQuery(year), sum: ["amount"] });
  return rows[0]?.sum_amount ?? 0;
}

export async function expenseCategoryTotals(year) {
  const { rows } = await base44.entities.Expense.aggregate({
    query: yearQuery(year),
    groupBy: "category",
    sum: ["amount"],
  });
  return rows.sort((a, b) => b.sum_amount - a.sum_amount);
}