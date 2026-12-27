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

// en-CA formats as YYYY-MM-DD.
export const today = () => new Date().toLocaleDateString("en-CA");

export async function nextNumber(type, issueDate) {
  const prefix = `${type === "quote" ? "Q" : "INV"}-${issueDate.slice(0, 4)}-`;
  const page = await base44.entities.BillingDocument.filter(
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