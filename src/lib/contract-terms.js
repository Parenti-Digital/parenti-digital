// The starting wording for every new contract. Text in [brackets] is for the owner to fill in.
// Sections marked `detail` are the full terms: collapsed on screen, always printed in the PDF.

export const includedBody = (list, notes) =>
  [`Parenti Digital will provide only the following:\n${list}`, notes].filter(Boolean).join("\n\n");

export const paymentBody = (total) =>
  `The total price is ${total}. [Deposit amount] is due before work begins, and the balance is due when the work is complete. The Client is responsible for paying every invoice in full and on time.`;

const keyTerms = [
  {
    heading: "What's included",
    body: includedBody("- [list each service and what will be delivered]"),
  },
  {
    heading: "What's not included",
    body: `Anything not listed under "What's included" is not part of this contract and is quoted separately. Unless listed there, this means:
- Equipment, software, licenses, hosting, domains, subscriptions and other third-party costs
- Writing, photos, video, music and other content
- Maintenance, updates, backups, monitoring and support after delivery
- Additional revisions, rush work, training and travel
- Fixing problems caused by the Client, other people or third-party services
- Any promise of sales, traffic, search rankings, followers or views`,
  },
  {
    heading: "Timeline",
    body: "Work begins on [start date] and is expected to finish by [end date]. These dates are estimates and move if the Client's content, access, approvals or payments are late.",
  },
  { heading: "Payment", body: paymentBody("[amount]") },
  {
    heading: "Client responsibilities",
    body: "The Client provides the content, access, decisions and approvals needed for the work, has the right to use everything it supplies, and is responsible for how the finished work is used.",
  },
  {
    heading: "Limits on responsibility",
    body: "Parenti Digital does not guarantee results and is not responsible for third-party services, the Client's content, or the Client's use of the work. Its total liability is limited to the amount the Client paid under this contract, and the Client covers claims caused by its content or use. The full terms below explain these limits.",
  },
];

const fullTerms = [
  {
    heading: "Payment terms",
    body: `The Client is responsible for all amounts due under this contract, including applicable taxes and any third-party costs it approves.
Invoices are due on the date shown on the invoice, or on receipt if no date is shown. Overdue amounts are charged 1.5% per month, or the highest rate the law allows if that is lower.
The Client must report any billing dispute in writing within 10 days of the invoice date and pay the undisputed part on time. The Client may not hold back or reduce a payment because of an unrelated claim.
Parenti Digital may pause work, withhold deliverables or suspend services it provides while a payment is overdue, and is not responsible for the effects of that pause.
Deposits reserve time and cover early work, and are non-refundable except where the law requires a refund. The Client will pay reasonable collection costs and attorney's fees for unpaid amounts, and will contact Parenti Digital to resolve a concern before disputing a charge with a bank or card company.`,
  },
  {
    heading: "Changes and extra work",
    body: "Any change or addition to the included services is extra work. Parenti Digital will quote it separately, and it begins only after the Client approves it in writing, including by email. Extra work may change the timeline. These terms also apply to all extra work.",
  },
  {
    heading: "Client content, access and accounts",
    body: `The Client confirms that it owns or has permission to use everything it supplies, including text, images, video, music, logos and data, and that its use is lawful.
The Client is responsible for the accuracy of its content, for the legal notices, privacy, accessibility and industry rules that apply to its business, and for keeping its own copies and backups.
The Client is responsible for its accounts and passwords, for who it gives access to, and for changes made by anyone other than Parenti Digital. Parenti Digital is not responsible for delays or problems caused by missing, late or incorrect content, access or instructions.`,
  },
  {
    heading: "Review and acceptance",
    body: "The Client will review delivered work promptly and report in writing, within 10 days of delivery, anything that does not match the included services. Parenti Digital will correct those items at no extra charge. Work is accepted when the Client approves it, uses it publicly, or does not report a problem within those 10 days. Later corrections are extra work.",
  },
  {
    heading: "Use of the work",
    body: "After delivery, the Client is solely responsible for how the work, systems, equipment and accounts are used, operated, maintained and secured, by the Client or anyone it allows to use them. Parenti Digital is not responsible for misuse, for changes made by others, or for decisions the Client makes based on its advice or training.",
  },
  {
    heading: "Third-party services and equipment",
    body: "The work may rely on products and services from others, such as hosting, domain, email, payment, streaming and social media companies, internet providers, software and equipment makers. Their own terms, prices and warranties apply. Parenti Digital does not control them and is not responsible for their outages, changes, fees, security incidents, account suspensions, data loss or defects.",
  },
  {
    heading: "Live events, streaming and recording",
    body: `Live production carries risks that cannot be fully removed. Parenti Digital is not responsible for interrupted, delayed, blocked or lost streams or recordings caused by internet, power, venue, platform, equipment or other conditions outside its reasonable control.
The Client is responsible for permissions from the venue and the people recorded, for music and performance licenses, for a safe place to work, and for the condition of equipment it supplies.`,
  },
  {
    heading: "No guarantees",
    body: `Parenti Digital will perform the included services with reasonable care. It does not promise any particular result, including sales, revenue, traffic, search rankings, audience size, or work that is uninterrupted, error-free or completely secure.
EXCEPT AS STATED IN THIS CONTRACT, AND TO THE FULLEST EXTENT THE LAW ALLOWS, THE SERVICES AND DELIVERABLES ARE PROVIDED "AS IS", AND PARENTI DIGITAL DISCLAIMS ALL OTHER WARRANTIES, EXPRESS OR IMPLIED, INCLUDING MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NON-INFRINGEMENT.`,
  },
  {
    heading: "Limitation of liability",
    body: `TO THE FULLEST EXTENT THE LAW ALLOWS, PARENTI DIGITAL IS NOT LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES, OR FOR LOST PROFITS, REVENUE, BUSINESS, DATA OR REPUTATION, EVEN IF TOLD THEY WERE POSSIBLE.
PARENTI DIGITAL'S TOTAL LIABILITY FOR ALL CLAIMS CONNECTED TO THIS CONTRACT, WHETHER BASED ON CONTRACT, NEGLIGENCE OR ANY OTHER THEORY, WILL NOT EXCEED THE AMOUNT THE CLIENT PAID UNDER THIS CONTRACT.
These limits are part of how the price was set. They do not limit liability that cannot legally be limited, such as liability for fraud, gross negligence or willful misconduct.`,
  },
  {
    heading: "Claims against Parenti Digital",
    body: `Before making a claim, the Client will describe the problem in writing and give Parenti Digital 30 days to correct it. To the extent the law allows, correcting the work or refunding the amount paid for the affected part is the Client's only remedy.
Claims may be made only against Parenti Digital LLC, and not personally against its owner, employees or contractors, to the extent the law allows. Any claim must be started within one year after the event that caused it, unless the law requires a longer period.`,
  },
  {
    heading: "Client indemnification",
    body: "To the fullest extent the law allows, the Client will defend, indemnify and hold harmless Parenti Digital LLC and its owner, employees and contractors from claims, losses, damages and costs, including reasonable attorney's fees, made by others and arising from the Client's content, business, products, events, use of the work, violation of law or breach of this contract. This does not apply to the extent a claim was caused by Parenti Digital's own gross negligence or willful misconduct.",
  },
  {
    heading: "Ownership",
    body: "Parenti Digital owns all work until it is paid in full. After full payment, the Client owns the final deliverables made specifically for it. Parenti Digital keeps its tools, templates, methods, drafts, source files and general know-how, and gives the Client a non-exclusive right to use any that are part of the final deliverables. Third-party software, fonts, music and media stay under their own licenses. If payment is not made in full, the Client must stop using the work.",
  },
  {
    heading: "Confidentiality and portfolio",
    body: "Each party will keep the other's non-public business information private and use it only for this contract, unless the law requires disclosure. Parenti Digital may show publicly released work and the Client's name in its portfolio unless the Client objects in writing.",
  },
  {
    heading: "Cancellation",
    body: `Either party may cancel with 14 days' written notice. Parenti Digital may cancel immediately if a payment is more than 15 days overdue, or if the Client breaks this contract or asks for anything unlawful or unsafe.
On cancellation, the Client will pay for all work completed, time reserved that cannot be rebooked, and third-party costs already committed. If the Client does not respond for 30 days, Parenti Digital may close the project and invoice the work completed.`,
  },
  {
    heading: "Events outside our control",
    body: "Neither party is responsible for a delay or failure caused by events outside its reasonable control, such as illness, severe weather, power or internet failure, government action or third-party outages. Dates will be extended reasonably. This does not excuse payment for work already performed.",
  },
  {
    heading: "Independent contractor",
    body: "Parenti Digital is an independent contractor, not an employee, partner or agent of the Client. It decides how the work is done, may use subcontractors, and may work for other clients.",
  },
  {
    heading: "Disputes and governing law",
    body: "The parties will first try in good faith to settle any dispute by discussing it directly. This contract is governed by the laws of the State of [state], and any lawsuit must be filed in the state or federal courts serving [county and state].",
  },
  {
    heading: "General terms",
    body: `This contract is the entire agreement about the included services and replaces earlier discussions and proposals. If the full terms conflict with "What's included", "What's not included", "Timeline" or "Payment", those sections control.
Changes must be agreed in writing. If part of this contract cannot be enforced, it will be applied as far as the law allows and the rest stays in effect. Not enforcing a term once does not waive it. The Client may not transfer this contract without written permission.
Terms about payment, ownership, confidentiality, liability, indemnification and disputes continue after the contract ends. Notices may be sent by email. Electronic signatures are valid, and the person signing confirms they have authority to sign for the Client. Nothing here removes rights that the law does not allow a client to give up.`,
  },
];

export const starterSections = [
  ...keyTerms,
  ...fullTerms.map((section) => ({ ...section, detail: true })),
];

// Key terms first, then the full terms, so numbering matches on screen, in the editor and in the PDF.
export const splitSections = (sections) => {
  const key = sections.filter((section) => !section.detail);
  const full = sections.filter((section) => section.detail);
  return { key, full, all: [...key, ...full] };
};