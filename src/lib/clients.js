import { base44 } from "@/api/base44Client";

// The client details every quote, invoice, contract, project and schedule keeps a copy of.
export const clientDetails = (record) => ({
  client_id: record.client_id || null,
  client_name: record.client_name || "",
  client_email: record.client_email || "",
  organization: record.organization || "",
});

export const fromClient = (client) => ({
  client_id: client.id,
  client_name: client.name,
  client_email: client.email,
  organization: client.organization || "",
});

const findByEmail = async (email) =>
  (await base44.entities.Client.filter({ email }, { limit: 1 })).items[0];

// Links a form to its client, adding the client when the email is new.
export async function linkClient(form) {
  const email = form.client_email.trim().toLowerCase();
  let id = form.client_id;
  if (!id) {
    const client =
      (await findByEmail(email)) ??
      (await base44.entities.Client.create({
        name: form.client_name.trim(),
        email,
        organization: form.organization,
      }));
    id = client.id;
  }
  return { ...form, client_email: email, client_id: id };
}

export async function saveClient(id, form) {
  const data = { ...form, name: form.name.trim(), email: form.email.trim().toLowerCase() };
  const match = await findByEmail(data.email);
  if (match && match.id !== id) throw new Error(`${match.name} already uses this email.`);
  if (!id) return base44.entities.Client.create(data);

  const saved = await base44.entities.Client.update(id, data);
  // Ongoing work follows the new details. Quotes, invoices and contracts keep what they were issued with.
  const { client_id, ...details } = fromClient({ ...data, id });
  await base44.entities.RecurringInvoice.updateMany({ client_id }, { $set: details });
  await base44.entities.Project.updateMany({ client_id }, { $set: details });
  return saved;
}