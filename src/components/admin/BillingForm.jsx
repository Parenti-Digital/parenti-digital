import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Field, { inputClass } from "@/components/admin/Field";
import LineItemsEditor, { emptyItem } from "@/components/admin/LineItemsEditor";
import { itemsTotal, nextNumber, today } from "@/lib/billing";

// `doc` is a saved record, or just { type } for a new one.
export default function BillingForm({ doc, onClose, onSaved }) {
  const [form, setForm] = useState({
    client_name: doc.client_name || "",
    client_email: doc.client_email || "",
    organization: doc.organization || "",
    issue_date: doc.issue_date || today(),
    due_date: doc.due_date || "",
    notes: doc.notes || "",
    items: doc.items || [{ ...emptyItem }],
  });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const save = useMutation({
    mutationFn: async () => {
      const items = form.items.map((item) => ({
        description: item.description,
        quantity: Number(item.quantity),
        unit_price: Number(item.unit_price),
      }));
      const data = {
        ...form,
        client_email: form.client_email.trim(),
        due_date: form.due_date || null,
        items,
        total: itemsTotal(items),
      };
      if (doc.id) return base44.entities.BillingDocument.update(doc.id, data);
      return base44.entities.BillingDocument.create({
        ...data,
        type: doc.type,
        status: "draft",
        number: await nextNumber(doc.type, form.issue_date),
      });
    },
    onSuccess: onSaved,
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{doc.id ? `Edit ${doc.number}` : `New ${doc.type}`}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
          className="space-y-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Client name">
              <input required value={form.client_name} onChange={set("client_name")} className={inputClass} />
            </Field>
            <Field label="Client email">
              <input type="email" required value={form.client_email} onChange={set("client_email")} className={inputClass} />
            </Field>
            <Field label="Organization (optional)" className="sm:col-span-2">
              <input value={form.organization} onChange={set("organization")} className={inputClass} />
            </Field>
            <Field label="Issue date">
              <input type="date" required value={form.issue_date} onChange={set("issue_date")} className={inputClass} />
            </Field>
            <Field label={doc.type === "quote" ? "Valid until (optional)" : "Due date (optional)"}>
              <input type="date" value={form.due_date} onChange={set("due_date")} className={inputClass} />
            </Field>
          </div>
          <LineItemsEditor
            items={form.items}
            onChange={(items) => setForm((prev) => ({ ...prev, items }))}
          />
          <Field label={doc.type === "quote" ? "Notes and terms" : "Notes and how to pay"}>
            <textarea rows={4} value={form.notes} onChange={set("notes")} className={`${inputClass} h-auto py-2`} />
          </Field>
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