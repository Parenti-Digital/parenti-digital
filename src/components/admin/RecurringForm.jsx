import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import ClientFields from "@/components/admin/ClientFields";
import Field, { inputClass } from "@/components/admin/Field";
import FormDialog from "@/components/admin/FormDialog";
import LineItemsEditor, { emptyItem } from "@/components/admin/LineItemsEditor";
import { cleanItems, itemsTotal, today } from "@/lib/billing";
import { clientDetails, linkClient } from "@/lib/clients";
import { frequencies } from "@/lib/recurring";

// `schedule` is a saved record, or {} for a new one.
export default function RecurringForm({ schedule, onClose, onSaved }) {
  const [form, setForm] = useState({
    ...clientDetails(schedule),
    items: schedule.items || [{ ...emptyItem }],
    notes: schedule.notes || "",
    frequency: schedule.frequency || "monthly",
    next_date: schedule.next_date || today(),
    due_days: schedule.due_days ?? 14,
    auto_send: schedule.auto_send ?? true,
  });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const save = useMutation({
    mutationFn: async () => {
      const items = cleanItems(form.items);
      const total = itemsTotal(items);
      if (total < 0.5) throw new Error("The total must be at least $0.50.");
      const moved = form.next_date !== schedule.next_date || form.frequency !== schedule.frequency;
      const data = {
        ...(await linkClient(form)),
        items,
        total,
        due_days: Number(form.due_days),
        // Later dates are counted from the date you picked.
        ...(moved ? { anchor_date: form.next_date } : {}),
      };
      return schedule.id
        ? base44.entities.RecurringInvoice.update(schedule.id, data)
        : base44.entities.RecurringInvoice.create({ ...data, status: "active" });
    },
    onSuccess: onSaved,
  });

  return (
    <FormDialog
      title={schedule.id ? "Edit recurring invoice" : "New recurring invoice"}
      description="Invoices are created each morning at 8 AM Central on the dates you set."
      save={save}
      onClose={onClose}
    >
      <ClientFields form={form} setForm={setForm} />
      <LineItemsEditor items={form.items} onChange={(items) => setForm((prev) => ({ ...prev, items }))} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Repeats">
          <select value={form.frequency} onChange={set("frequency")} className={inputClass}>
            {Object.entries(frequencies).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Next invoice date">
          <input type="date" required min={schedule.id ? undefined : today()} value={form.next_date} onChange={set("next_date")} className={inputClass} />
        </Field>
        <Field label="Days to pay">
          <input type="number" min="0" max="365" step="1" required value={form.due_days} onChange={set("due_days")} className={inputClass} />
        </Field>
      </div>
      <Field label="Notes (optional)">
        <textarea rows={3} value={form.notes} onChange={set("notes")} className={`${inputClass} h-auto py-2`} />
      </Field>
      <label className="flex items-center gap-3 text-sm">
        <input
          type="checkbox"
          checked={form.auto_send}
          onChange={(event) => setForm((prev) => ({ ...prev, auto_send: event.target.checked }))}
          className="h-5 w-5 accent-primary"
        />
        Email each invoice to the client automatically
      </label>
    </FormDialog>
  );
}