import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import ClientFields from "@/components/admin/ClientFields";
import Field, { inputClass } from "@/components/admin/Field";
import FormDialog from "@/components/admin/FormDialog";
import LineItemsEditor, { emptyItem } from "@/components/admin/LineItemsEditor";
import ProjectSelect from "@/components/admin/ProjectSelect";
import { cleanItems, itemsTotal, nextNumber, today } from "@/lib/billing";
import { clientDetails, linkClient } from "@/lib/clients";

// `doc` is a saved record, or { type } plus any starting values for a new one.
export default function BillingForm({ doc, onClose, onSaved }) {
  const isQuote = doc.type === "quote";
  const [form, setForm] = useState({
    ...clientDetails(doc),
    project_id: doc.project_id || null,
    issue_date: doc.issue_date || today(),
    due_date: doc.due_date || "",
    notes: doc.notes || "",
    items: doc.items || [{ ...emptyItem }],
  });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const save = useMutation({
    mutationFn: async () => {
      const items = cleanItems(form.items);
      const due_date = form.due_date || null;
      const data = { ...(await linkClient(form)), due_date, items, total: itemsTotal(items) };
      if (doc.id) {
        const moved = due_date !== (doc.due_date || null);
        return base44.entities.BillingDocument.update(doc.id, {
          ...data,
          // A new due date starts the reminders over.
          ...(moved ? { reminder_count: 0, last_reminder_date: null } : {}),
        });
      }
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
    <FormDialog
      title={doc.id ? `Edit ${doc.number}` : `New ${doc.type}`}
      save={save}
      onClose={onClose}
    >
      <ClientFields form={form} setForm={setForm} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Issue date">
          <input type="date" required value={form.issue_date} onChange={set("issue_date")} className={inputClass} />
        </Field>
        <Field label={isQuote ? "Valid until (optional)" : "Due date (needed for reminders)"}>
          <input type="date" value={form.due_date} onChange={set("due_date")} className={inputClass} />
        </Field>
        {isQuote ? null : (
          <ProjectSelect
            value={form.project_id}
            onChange={(project_id) => setForm((prev) => ({ ...prev, project_id }))}
          />
        )}
      </div>
      <LineItemsEditor
        items={form.items}
        onChange={(items) => setForm((prev) => ({ ...prev, items }))}
      />
      <Field label={isQuote ? "Notes and terms" : "Notes and how to pay"}>
        <textarea rows={4} value={form.notes} onChange={set("notes")} className={`${inputClass} h-auto py-2`} />
      </Field>
    </FormDialog>
  );
}