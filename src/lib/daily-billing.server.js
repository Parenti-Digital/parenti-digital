import { addDays, formatDate, lineTotal, money, nextNumber, overdueQuery, today } from "@/lib/billing";
import { canPayOnline, paymentLink, settlePending } from "@/lib/invoice-payments.server";
import { nextOccurrence } from "@/lib/recurring";
import { BRAND } from "@/lib/services-data";

const MAX_REMINDERS = 3;
const REMINDER_GAP_DAYS = 7;

async function sendInvoiceNotice(admin, doc, copy) {
  const payable = canPayOnline(doc);
  const result = await admin.integrations.Core.SendEmail({
    to: doc.client_email,
    from_name: "Parenti Digital",
    template_name: "InvoiceNotice",
    category: "transactional",
    variables: {
      ...copy,
      number: doc.number,
      due_date: formatDate(doc.due_date) || "On receipt",
      total: money(doc.total),
      items: doc.items.map((item) => `${item.description}: ${money(lineTotal(item))}`).join("\n"),
      notes: doc.notes || "",
      action_link: payable ? await paymentLink(admin, doc) : BRAND.emailHref,
      action_label: payable ? `Pay ${money(doc.total)} online` : "Email Parenti Digital",
      contact_email: BRAND.email,
    },
  });
  return result?.success === false
    ? { sent: false, message: result.message || "The email could not be delivered." }
    : { sent: true };
}

export async function sendReminder(admin, doc) {
  const result = await sendInvoiceNotice(admin, doc, {
    subject_line: `Reminder: invoice ${doc.number} from Parenti Digital is past due`,
    headline: `A quick reminder, ${doc.client_name}.`,
    subheadline: `Invoice ${doc.number} was due ${formatDate(doc.due_date)}. If you already paid, please disregard this.`,
  });
  if (result.sent) {
    await admin.entities.BillingDocument.update(doc.id, {
      reminder_count: (doc.reminder_count ?? 0) + 1,
      last_reminder_date: today(),
    });
  }
  return result;
}

async function all(entity, query, sort) {
  const items = [];
  let cursor;
  do {
    const page = await entity.filter(query, { sort, limit: 100, ...(cursor ? { cursor } : {}) });
    items.push(...page.items);
    cursor = page.has_more ? page.next_cursor : null;
  } while (cursor);
  return items;
}

// The key keeps a repeated run from billing the same period twice.
async function createDueInvoice(admin, schedule) {
  const { BillingDocument, RecurringInvoice } = admin.entities;
  const recurring_key = `${schedule.id}:${schedule.next_date}`;
  const existing = await BillingDocument.filter({ recurring_key }, { limit: 1 });
  if (existing.items.length === 0) {
    const issue_date = today();
    await BillingDocument.create({
      type: "invoice",
      status: "draft",
      number: await nextNumber("invoice", issue_date, admin),
      client_id: schedule.client_id,
      client_name: schedule.client_name,
      client_email: schedule.client_email,
      organization: schedule.organization,
      issue_date,
      due_date: addDays(issue_date, schedule.due_days ?? 14),
      items: schedule.items,
      total: schedule.total,
      notes: schedule.notes,
      recurring_key,
      auto_send: schedule.auto_send !== false,
    });
  }
  await RecurringInvoice.updateMany(
    { id: schedule.id, next_date: schedule.next_date },
    { $set: { next_date: nextOccurrence(schedule, schedule.next_date) } },
  );
}

async function emailNewInvoice(admin, doc) {
  const result = await sendInvoiceNotice(admin, doc, {
    subject_line: `Invoice ${doc.number} from Parenti Digital`,
    headline: `Your invoice is ready, ${doc.client_name}.`,
    subheadline: "Here is what it covers and how to pay.",
  });
  // An undeliverable invoice stays a draft, which the dashboard lists as not sent.
  await admin.entities.BillingDocument.update(
    doc.id,
    result.sent
      ? { status: "sent", sent_at: new Date().toISOString(), auto_send: false }
      : { auto_send: false },
  );
}

const reminderDue = (doc) =>
  (doc.reminder_count ?? 0) < MAX_REMINDERS &&
  (!doc.last_reminder_date || doc.last_reminder_date <= addDays(today(), -REMINDER_GAP_DAYS));

export async function runDailyBilling(admin) {
  const { BillingDocument, RecurringInvoice } = admin.entities;
  const summary = { created: 0, emailed: 0, reminded: 0, failed: 0 };
  // One client's failure must not stop the others.
  const each = async (items, key, action) => {
    for (const item of items) {
      try {
        await action(admin, item);
        summary[key] += 1;
      } catch (error) {
        summary.failed += 1;
        console.error(`Daily billing: ${key} failed for ${item.id}`, error);
      }
    }
  };

  // Record any payment that already arrived, so nobody is reminded about a paid invoice.
  await settlePending(admin, {}, 50);
  await each(
    await all(RecurringInvoice, { status: "active", next_date: { $lte: today() } }, "next_date"),
    "created",
    createDueInvoice,
  );
  await each(
    await all(BillingDocument, { type: "invoice", status: "draft", auto_send: true }, "number"),
    "emailed",
    emailNewInvoice,
  );
  const late = await all(BillingDocument, { ...overdueQuery(), reminders_off: { $ne: true } }, "due_date");
  await each(late.filter(reminderDue), "reminded", sendReminder);
  return summary;
}