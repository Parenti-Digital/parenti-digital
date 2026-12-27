import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import ContractSectionsEditor from "@/components/admin/ContractSectionsEditor";
import Field, { inputClass } from "@/components/admin/Field";
import { today } from "@/lib/billing";
import { saveContract, starterSections } from "@/lib/contracts";

// `contract` is a saved record, or {} for a new one.
export default function ContractForm({ contract, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: contract.title || "Services Agreement",
    client_name: contract.client_name || "",
    client_email: contract.client_email || "",
    organization: contract.organization || "",
    issue_date: contract.issue_date || today(),
    sections: contract.sections || starterSections,
  });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const save = useMutation({
    mutationFn: () => saveContract(contract.id, { ...form, client_email: form.client_email.trim() }),
    onSuccess: onSaved,
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{contract.id ? `Edit ${contract.number}` : "New contract"}</DialogTitle>
          <DialogDescription>
            {contract.status === "sent"
              ? "Your client can't sign while this is a draft. Saving makes it a draft again, so email it when you're done."
              : "Replace anything in [brackets], and change, add or remove any section."}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
          className="space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Contract title">
              <input required value={form.title} onChange={set("title")} className={inputClass} />
            </Field>
            <Field label="Contract date">
              <input type="date" required value={form.issue_date} onChange={set("issue_date")} className={inputClass} />
            </Field>
            <Field label="Client name">
              <input required value={form.client_name} onChange={set("client_name")} className={inputClass} />
            </Field>
            <Field label="Client email">
              <input type="email" required value={form.client_email} onChange={set("client_email")} className={inputClass} />
            </Field>
            <Field label="Organization (optional)" className="sm:col-span-2">
              <input value={form.organization} onChange={set("organization")} className={inputClass} />
            </Field>
          </div>
          <ContractSectionsEditor
            sections={form.sections}
            onChange={(sections) => setForm((prev) => ({ ...prev, sections }))}
          />
          {save.isError ? (
            <p className="text-sm text-primary">Could not save. {save.error.message}</p>
          ) : null}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={save.isPending} className="font-bold">
              {save.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}