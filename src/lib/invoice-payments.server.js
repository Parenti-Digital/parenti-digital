import { formatDate, money } from "@/lib/billing";
import { BRAND } from "@/lib/services-data";

const SITE_URL = "https://parentidigital.com";

export const toCents = (dollars) => Math.round(Number(dollars) * 100);

// Base44 Payments rejects totals under $0.50.
export const canPayOnline = (doc) =>
  doc.type === "invoice" && doc.status !== "paid" && toCents(doc.total) >= 50;

export async function paymentLink(base44, doc) {
  let token = doc.pay_token;
  if (!token) {
    token = crypto.randomUUID();
    await base44.entities.BillingDocument.update(doc.id, { pay_token: token });
  }
  return `${SITE_URL}/pay/${token}`;
}

const describe = (invoice) => invoice.items.map((item) => item.description).join("; ");

async function recordIncome(admin, invoice, payment, date) {
  const { IncomeEntry } = admin.entities;
  const query = { checkout_id: payment.checkout_id };
  const find = async () => (await IncomeEntry.filter(query, { sort: "id", limit: 10 })).items;
  if ((await find()).length === 0) {
    await IncomeEntry.create({
      ...query,
      date,
      method: "Online payment",
      client: invoice.organization || invoice.client_name,
      description: describe(invoice),
      amount: payment.amount / 100,
      invoice_id: invoice.id,
      invoice_number: invoice.number,
    });
  }
  // The pay page and the payment workflow can run together: both keep the same single entry.
  const ids = (await find()).map((entry) => entry.id).sort();
  for (const id of ids.slice(1)) {
    await IncomeEntry.delete(id).catch((error) => {
      if (error.status !== 404) throw error;
    });
  }
}

async function sendReceipt(admin, invoice, payment, date) {
  try {
    const result = await admin.integrations.Core.SendEmail({
      to: payment.buyer_email,
      from_name: "Parenti Digital",
      template_name: "PaymentReceipt",
      category: "transactional",
      checkout_id: payment.checkout_id,
      variables: {
        client_name: invoice?.client_name || payment.client,
        number: payment.invoice_number,
        description: invoice ? describe(invoice) : "Invoice payment",
        paid_date: formatDate(date),
        total: money(payment.amount / 100),
        contact_email: BRAND.email,
      },
    });
    if (result?.success === false) console.error("Receipt not sent", result.message);
  } catch (error) {
    // The payment is already recorded, so a failed receipt must not undo it.
    console.error("Receipt failed", error);
  }
}

// Safe to repeat: only a payment confirmed by the provider changes anything, and only once.
export async function settlePayment(admin, payment) {
  const { items } = await admin.payments.listPurchases({ checkout_id: payment.checkout_id });
  if (items[0]?.status !== "paid") return;

  const invoice = await admin.entities.BillingDocument.get(payment.invoice_id).catch((error) => {
    if (error.status === 404) return null;
    throw error;
  });
  const date = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
  const matches =
    invoice &&
    toCents(invoice.total) === payment.amount &&
    (invoice.status !== "paid" || invoice.paid_checkout_id === payment.checkout_id);

  if (matches) {
    await recordIncome(admin, invoice, payment, date);
    await admin.entities.BillingDocument.update(invoice.id, {
      status: "paid",
      paid_date: date,
      paid_checkout_id: payment.checkout_id,
    });
  }
  const claimed = await admin.entities.InvoicePayment.updateMany(
    { id: payment.id, status: "pending" },
    { $set: { status: matches ? "paid" : "review", paid_date: date } },
  );
  if (claimed.updated === 1) await sendReceipt(admin, invoice, payment, date);
}

export async function settlePending(admin, query, limit) {
  const page = await admin.entities.InvoicePayment.filter(
    { ...query, status: "pending" },
    { sort: "-created_date", limit },
  );
  for (const payment of page.items) await settlePayment(admin, payment);
}