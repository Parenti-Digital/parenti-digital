import { formatSigned } from "@/lib/contracts";

export default function Signatures({ contract }) {
  const signatures = [
    { label: "For Parenti Digital", name: contract.owner_name, date: contract.owner_signed_at },
    { label: "For the Client", name: contract.signed_name, date: contract.signed_at },
  ];
  return (
    <div className="mt-10 grid gap-6 border-t border-border pt-8 sm:grid-cols-2">
      {signatures.map(({ label, name, date }) => (
        <div key={label}>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 min-h-[40px] break-words border-b border-border pb-1 font-serif text-2xl italic">
            {name}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {date ? `Signed ${formatSigned(date)}` : "Not signed yet"}
          </p>
        </div>
      ))}
    </div>
  );
}