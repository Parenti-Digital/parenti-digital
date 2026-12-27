import { base44 } from "@/api/base44Client";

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