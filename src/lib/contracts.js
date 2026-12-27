import { base44 } from "@/api/base44Client";
import { money } from "@/lib/billing";
import { clientDetails } from "@/lib/clients";

// Text in [brackets] is for the owner to fill in before sending.
export const starterSections = [
  {
    heading: "Services",
    body: "Parenti Digital will provide the following services: [describe the work and what will be delivered].",
  },
  {
    heading: "Timeline",
    body: "Work begins on [start date] and is expected to finish by [end date]. Delays in receiving content, access or approvals from the Client may move these dates.",
  },
  {
    heading: "Payment",
    body: "The total price is [amount]. [Deposit amount] is due before work begins, and the balance is due when the work is complete.",
  },
  {
    heading: "Changes",
    body: "Work outside the services described above will be quoted separately and begins only after the Client approves it in writing.",
  },
  {
    heading: "Client responsibilities",
    body: "The Client will provide the content, account access and approvals needed to complete the work, and confirms it has the right to use any material it supplies.",
  },
  {
    heading: "Ownership",
    body: "Once paid in full, the Client owns the final deliverables. Third-party software, fonts and media remain subject to their own licenses.",
  },
  {
    heading: "Cancellation",
    body: "Either party may cancel with [number] days' written notice. The Client will pay for work completed up to the cancellation date.",
  },
  {
    heading: "Governing law",
    body: "This contract is governed by the laws of the State of [state].",
  },
];

// A new contract filled in from a quote: same client, the quoted work as the services, the quoted price.
export function contractFromQuote(quote) {
  const work = quote.items
    .map((item) => `- ${item.description}${item.quantity === 1 ? "" : ` (quantity ${item.quantity})`}`)
    .join("\n");
  const bodies = {
    Services: [
      `Parenti Digital will provide the following services, as described in quote ${quote.number}:\n${work}`,
      quote.notes,
    ]
      .filter(Boolean)
      .join("\n\n"),
    Payment: `The total price is ${money(quote.total)}. [Deposit amount] is due before work begins, and the balance is due when the work is complete.`,
  };
  return {
    ...clientDetails(quote),
    quote_id: quote.id,
    quote_number: quote.number,
    amount: quote.total,
    sections: starterSections.map((section) => ({
      ...section,
      body: bodies[section.heading] ?? section.body,
    })),
  };
}

export const hasBlanks = (contract) =>
  contract.sections.some((section) => /\[[^\]]+\]/.test(`${section.heading} ${section.body}`));

export const formatSigned = (value) =>
  `${new Date(value)
    .toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Chicago" })
    .replace(/\u202f/g, " ")} CT`;

async function nextContractNumber(issueDate) {
  const prefix = `C-${issueDate.slice(0, 4)}-`;
  const page = await base44.entities.Contract.filter(
    { number: { $regex: `^${prefix}` } },
    { sort: "-number", limit: 1 },
  );
  const last = page.items[0] ? Number(page.items[0].number.slice(prefix.length)) : 0;
  return `${prefix}${String(last + 1).padStart(4, "0")}`;
}

// A quote leads to one contract, and creating it accepts the quote.
export async function saveContractFromQuote(data) {
  const { items } = await base44.entities.Contract.filter({ quote_id: data.quote_id }, { limit: 1 });
  const saved = await saveContract(items[0]?.id, data);
  await base44.entities.BillingDocument.update(data.quote_id, {
    status: "accepted",
    contract_id: items[0]?.id ?? saved.id,
  });
}

export async function deleteContract(contract) {
  await base44.entities.Contract.delete(contract.id);
  if (contract.quote_id) {
    await base44.entities.BillingDocument.updateMany(
      { id: contract.quote_id, contract_id: contract.id },
      { $set: { contract_id: null } },
    );
  }
}

// Every save gets a new version, so a client can only sign the terms they were shown.
export async function saveContract(id, data) {
  const draft = { ...data, status: "draft", version: crypto.randomUUID() };
  if (!id) {
    return base44.entities.Contract.create({
      ...draft,
      number: await nextContractNumber(data.issue_date),
      sign_token: crypto.randomUUID(),
    });
  }
  const result = await base44.entities.Contract.updateMany(
    { id, status: { $ne: "signed" } },
    { $set: { ...draft, owner_name: null, owner_signed_at: null } },
  );
  if (result.updated !== 1) throw new Error("This contract was already signed and can't be changed.");
  return result;
}