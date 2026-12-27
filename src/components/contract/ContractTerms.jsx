import FullTerms from "@/components/contract/FullTerms";
import { formatDate } from "@/lib/billing";
import { splitSections } from "@/lib/contract-terms";

export default function ContractTerms({ contract }) {
  const { key, full } = splitSections(contract.sections);
  const client = [contract.client_name, contract.organization].filter(Boolean).join(", ");
  return (
    <>
      <p className="text-sm text-muted-foreground">
        Contract {contract.number} · {formatDate(contract.issue_date)}
      </p>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.02em]">
        {contract.title}
      </h1>
      <p className="mt-4 text-base leading-relaxed">
        Between Parenti Digital LLC ("Parenti Digital") and {client} ("Client").
      </p>
      <ol className="mt-8 space-y-7">
        {key.map((section, index) => (
          <li key={index}>
            <h2 className="text-lg font-bold">
              {index + 1}. {section.heading}
            </h2>
            <p className="mt-2 whitespace-pre-wrap break-words text-base leading-relaxed text-muted-foreground">
              {section.body}
            </p>
          </li>
        ))}
      </ol>
      {full.length ? <FullTerms sections={full} offset={key.length} /> : null}
    </>
  );
}