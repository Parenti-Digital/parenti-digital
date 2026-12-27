import { base44 } from "@/api/base44Client";

export const yearQuery = (year) => ({ date: { $gte: `${year}-01-01`, $lte: `${year}-12-31` } });

export const incomePage = (year, cursor, limit = 50) =>
  base44.entities.IncomeEntry.filter(yearQuery(year), {
    sort: "date",
    limit,
    ...(cursor ? { cursor } : {}),
  });

export async function incomeSummary(year) {
  const { rows } = await base44.entities.IncomeEntry.aggregate({
    query: yearQuery(year),
    sum: ["amount"],
  });
  return { total: rows[0]?.sum_amount ?? 0, count: rows[0]?.count ?? 0 };
}

export async function incomeSources(year) {
  const { rows } = await base44.entities.IncomeEntry.aggregate({
    query: yearQuery(year),
    groupBy: "client",
    sum: ["amount"],
  });
  return rows.sort((a, b) => b.sum_amount - a.sum_amount);
}

const cell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

export async function downloadIncome(year) {
  const entries = [];
  let cursor;
  do {
    const page = await incomePage(year, cursor, 200);
    entries.push(...page.items);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);

  const total = entries.reduce((sum, entry) => sum + Math.round(entry.amount * 100), 0) / 100;
  const rows = [
    ["Date received", "Client", "Description", "Invoice", "Payment method", "Amount"],
    ...entries.map((entry) => [
      entry.date,
      entry.client,
      entry.description,
      entry.invoice_number,
      entry.method,
      entry.amount.toFixed(2),
    ]),
    ["", "", "", "", `Total ${year}`, total.toFixed(2)],
  ];
  // The byte order mark makes Excel read accented names correctly.
  const csv = `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}`;
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `parenti-digital-income-${year}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}