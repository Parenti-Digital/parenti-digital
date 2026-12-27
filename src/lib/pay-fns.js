import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { canPayOnline, settlePending, toCents } from "@/lib/invoice-payments.server";

// Public on purpose: clients pay without an account. The random token identifies the invoice.
const TokenInput = z.object({ token: z.string().uuid() });

async function currentInvoice(admin, token) {
  const find = async () =>
    (
      await admin.entities.BillingDocument.filter(
        { pay_token: token, type: "invoice" },
        { limit: 1 },
      )
    ).items[0];
  const invoice = await find();
  if (!invoice || invoice.status === "paid") return invoice;
  await settlePending(admin, { invoice_id: invoice.id }, 5);
  return find();
}

export const getPayableInvoice = createServerFn({ method: "GET" })
  .validator(TokenInput)
  .handler(async ({ data, context }) => {
    const invoice = await currentInvoice(context.getBase44().asServiceRole, data.token);
    if (!invoice) return null;
    return {
      number: invoice.number,
      client_name: invoice.client_name,
      due_date: invoice.due_date ?? null,
      paid_date: invoice.paid_date ?? null,
      items: invoice.items,
      total: invoice.total,
      paid: invoice.status === "paid",
      payable: canPayOnline(invoice),
    };
  });

export const createInvoiceCheckout = createServerFn({ method: "POST" })
  .validator(TokenInput)
  .handler(async ({ data, context }) => {
    const admin = context.getBase44().asServiceRole;
    const invoice = await currentInvoice(admin, data.token);
    if (!invoice || !canPayOnline(invoice)) return null;

    const amount = toCents(invoice.total);
    const [first_name, ...rest] = invoice.client_name.trim().split(/\s+/);
    const checkout = await admin.payments.createCheckout({
      items: [{ name: `Invoice ${invoice.number}`, amount, quantity: 1 }],
      success_path: `/pay/${data.token}`,
      presentation: "embedded",
      buyer: {
        email: invoice.client_email,
        first_name,
        ...(rest.length ? { last_name: rest.join(" ") } : {}),
      },
    });
    await admin.entities.InvoicePayment.create({
      checkout_id: checkout.checkout_id,
      invoice_id: invoice.id,
      invoice_number: invoice.number,
      client: invoice.organization || invoice.client_name,
      buyer_email: invoice.client_email,
      amount,
      status: "pending",
    });
    return checkout;
  });