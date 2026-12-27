import { base44 } from "@/api/base44Client";

export const money = (value) =>
  Number(value || 0).toLocaleString("en-US", { style: "currency", currency: "USD" });

export const lineTotal = (item) =>
  Math.round(Number(item.quantity || 0) * Number(item.unit_price || 0) * 100) / 100;

export const itemsTotal = (items) =>
  Math.round(items.reduce((sum, item) => sum + lineTotal(item), 0) * 100) / 100;

export const formatDate = (date) =>
  date
    ? new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
        dateStyle: "medium",
        timeZone: "UTC",
      })
    : "";

// en-CA formats as YYYY-MM-DD. The business day is Chicago's, in the browser and on the server.
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });

export const addDays = (date, days) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

export const overdueQuery = () => ({ type: "invoice", status: "sent", due_date: { $lt: today() } });

export const daysOverdue = (doc) =>
  doc.type === "invoice" && doc.status === "sent" && doc.due_date
    ? Math.max(0, Math.round((Date.parse(today()) - Date.parse(doc.due_date)) / 86_400_000))
    : 0;

export const cleanItems = (items) =>
  items.map((item) => ({
    description: item.description,
    quantity: Number(item.quantity),
    unit_price: Number(item.unit_price),
  }));

export async function nextNumber(type, issueDate, client = base44) {
  const prefix = `${type === "quote" ? "Q" : "INV"}-${issueDate.slice(0, 4)}-`;
  const page = await client.entities.BillingDocument.filter(
    { type, number: { $regex: `^${prefix}` } },
    { sort: "-number", limit: 1 },
  );
  const last = page.items[0] ? Number(page.items[0].number.slice(prefix.length)) : 0;
  return `${prefix}${String(last + 1).padStart(4, "0")}`;
}

// Clearing any linked entry first keeps a retry from counting the payment twice.
export async function markInvoicePaid(invoice, { date, method }) {
  await base44.entities.IncomeEntry.deleteMany({ invoice_id: invoice.id });
  await base44.entities.IncomeEntry.create({
    date,
    method,
    client: invoice.organization || invoice.client_name,
    description: invoice.items.map((item) => item.description).join("; "),
    amount: invoice.total,
    invoice_id: invoice.id,
    invoice_number: invoice.number,
  });
  await base44.entities.BillingDocument.update(invoice.id, { status: "paid", paid_date: date });
}

export async function markInvoiceUnpaid(invoice) {
  await base44.entities.IncomeEntry.deleteMany({ invoice_id: invoice.id });
  await base44.entities.BillingDocument.update(invoice.id, {
    status: "sent",
    paid_date: null,
    paid_checkout_id: null,
  });
}