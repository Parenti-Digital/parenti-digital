import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import ContractProjectButton from "@/components/admin/ContractProjectButton";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import { formatDate } from "@/lib/billing";
import { downloadContract } from "@/lib/contract-pdf";
import { deleteContract, formatSigned } from "@/lib/contracts";

const statuses = {
  draft: { label: "Draft", className: "border-border text-muted-foreground" },
  sent: { label: "Waiting for signature", className: "border-yellow-400/50 text-yellow-400" },
  signed: { label: "Signed", className: "border-green-500/50 text-green-400" },
};

export default function ContractRow({ contract, onAction, onChanged }) {
  const remove = useMutation({
    mutationFn: () => deleteContract(contract),
    onSuccess: onChanged,
    onError: () => toast.error("Could not delete this contract."),
  });
  const isSigned = contract.status === "signed";
  const status = statuses[contract.status];

  return (
    <li className="bg-background p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-bold">
            {contract.number} · {contract.title}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {contract.client_name}
            {contract.organization ? ` · ${contract.organization}` : ""} · {formatDate(contract.issue_date)}
            {contract.quote_number ? ` · From ${contract.quote_number}` : ""}
          </p>
          {isSigned ? (
            <p className="mt-1 text-sm text-muted-foreground">
              Signed by {contract.signed_name}, {formatSigned(contract.signed_at)}
            </p>
          ) : null}
        </div>
        <span className={`border px-3 py-1.5 text-sm ${status.className}`}>{status.label}</span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {isSigned ? (
          <ContractProjectButton contract={contract} onChanged={onChanged} />
        ) : (
          <>
            <Button size="sm" className="font-bold" onClick={() => onAction("send", contract)}>
              {contract.status === "sent" ? "Email again" : "Email to sign"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => onAction("edit", contract)}>
              Edit
            </Button>
          </>
        )}
        <Button size="sm" variant="outline" onClick={() => downloadContract(contract)}>
          PDF
        </Button>
        <div className="ml-auto">
          <ConfirmDelete
            label={`Delete ${contract.number}`}
            title={`Delete ${contract.number}?`}
            description={
              isSigned
                ? "This removes the signed contract, and your client's link stops working. Download the PDF first if you need a copy."
                : "This cannot be undone, and any link you sent stops working."
            }
            onConfirm={() => remove.mutate()}
          />
        </div>
      </div>
    </li>
  );
}