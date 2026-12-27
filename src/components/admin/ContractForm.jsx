import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import ClientFields from "@/components/admin/ClientFields";
import ContractSectionsEditor from "@/components/admin/ContractSectionsEditor";
import Field, { inputClass } from "@/components/admin/Field";
import FormDialog from "@/components/admin/FormDialog";
import { today } from "@/lib/billing";
import { clientDetails, linkClient } from "@/lib/clients";
import { starterSections } from "@/lib/contract-terms";
import { saveContract, saveContractFromQuote } from "@/lib/contracts";

// `contract` is a saved record, a new one filled in from a quote, or {} for a blank one.
export default function ContractForm({ contract, onClose, onSaved }) {
  const [form, setForm] = useState({
    ...clientDetails(contract),
    title: contract.title || "Services Agreement",
    issue_date: contract.issue_date || today(),
    sections: contract.sections || starterSections,
  });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const save = useMutation({
    mutationFn: async () => {
      const data = await linkClient(form);
      if (contract.id || !contract.quote_id) return saveContract(contract.id, data);
      const { quote_id, quote_number, amount } = contract;
      return saveContractFromQuote({ ...data, quote_id, quote_number, amount });
    },
    onSuccess: onSaved,
  });

  return (
    <FormDialog
      title={
        contract.id
          ? `Edit ${contract.number}`
          : contract.quote_number
            ? `New contract from ${contract.quote_number}`
            : "New contract"
      }
      description={
        contract.status === "sent"
          ? "Your client can't sign while this is a draft. Saving makes it a draft again, so email it when you're done."
          : "Replace anything in [brackets], and change, add or remove any section."
      }
      save={save}
      onClose={onClose}
    >
      <ClientFields form={form} setForm={setForm} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Contract title">
          <input required value={form.title} onChange={set("title")} className={inputClass} />
        </Field>
        <Field label="Contract date">
          <input type="date" required value={form.issue_date} onChange={set("issue_date")} className={inputClass} />
        </Field>
      </div>
      <ContractSectionsEditor
        sections={form.sections}
        onChange={(sections) => setForm((prev) => ({ ...prev, sections }))}
      />
    </FormDialog>
  );
}