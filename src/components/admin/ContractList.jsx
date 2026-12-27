import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import ContractForm from "@/components/admin/ContractForm";
import ContractRow from "@/components/admin/ContractRow";
import SendContractDialog from "@/components/admin/SendContractDialog";

const dialogs = { edit: ContractForm, send: SendContractDialog };

export default function ContractList({ contracts }) {
  const queryClient = useQueryClient();
  const [dialog, setDialog] = useState(null);
  const refresh = () => queryClient.invalidateQueries();
  const ActiveDialog = dialog ? dialogs[dialog.kind] : null;

  return (
    <>
      <ul className="grid gap-px border border-border bg-border">
        {contracts.map((contract) => (
          <ContractRow
            key={contract.id}
            contract={contract}
            onAction={(kind, target) => setDialog({ kind, contract: target })}
            onChanged={refresh}
          />
        ))}
      </ul>
      {ActiveDialog ? (
        <ActiveDialog
          contract={dialog.contract}
          onClose={() => setDialog(null)}
          onSaved={() => {
            refresh();
            setDialog(null);
          }}
        />
      ) : null}
    </>
  );
}