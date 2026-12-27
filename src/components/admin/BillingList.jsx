import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import BillingForm from "@/components/admin/BillingForm";
import BillingRow from "@/components/admin/BillingRow";
import ContractForm from "@/components/admin/ContractForm";
import PaymentDialog from "@/components/admin/PaymentDialog";
import SendDialog from "@/components/admin/SendDialog";
import { contractFromQuote } from "@/lib/contracts";

export default function BillingList({ docs }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null);
  // Billing feeds the dashboard, income, clients and projects, so all of them refresh.
  const refresh = () => queryClient.invalidateQueries();
  const props = {
    onClose: () => setDialog(null),
    onSaved: () => {
      refresh();
      setDialog(null);
    },
  };

  return (
    <>
      <ul className="grid gap-px border border-border bg-border">
        {docs.map((doc) => (
          <BillingRow
            key={doc.id}
            doc={doc}
            onAction={(kind, target) => setDialog({ kind, doc: target })}
            onChanged={refresh}
          />
        ))}
      </ul>
      {dialog?.kind === "edit" ? <BillingForm doc={dialog.doc} {...props} /> : null}
      {dialog?.kind === "send" ? <SendDialog doc={dialog.doc} {...props} /> : null}
      {dialog?.kind === "pay" ? <PaymentDialog invoice={dialog.doc} {...props} /> : null}
      {dialog?.kind === "contract" ? (
        <ContractForm
          contract={contractFromQuote(dialog.doc)}
          onClose={props.onClose}
          onSaved={() => {
            props.onSaved();
            toast.success("Contract created and quote accepted. Email it when it's ready.");
            navigate({ to: "/admin/contracts" });
          }}
        />
      ) : null}
    </>
  );
}