import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Field, { inputClass } from "@/components/admin/Field";
import { today } from "@/lib/billing";

export default function IncomeForm({ entry, onClose, onSaved }) {
  const [form, setForm] = useState({
    date: entry.date || today(),
    client: entry.client || "",
    description: entry.description || "",
    method: entry.method || "",
    amount: entry.amount ?? "",
  });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const save = useMutation({
    mutationFn: () => {
      const data = { ...form, amount: Number(form.amount) };
      return entry.id
        ? base44.entities.IncomeEntry.update(entry.id, data)
        : base44.entities.IncomeEntry.create(data);
    },
    onSuccess: onSaved,
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{entry.id ? "Edit income" : "Add income"}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <Field label="Date received">
            <input type="date" required value={form.date} onChange={set("date")} className={inputClass} />
          </Field>
          <Field label="Amount">
            <input type="number" step="0.01" required value={form.amount} onChange={set("amount")} className={inputClass} />
          </Field>
          <Field label="Client">
            <input required value={form.client} onChange={set("client")} className={inputClass} />
          </Field>
          <Field label="Payment method (optional)">
            <input value={form.method} onChange={set("method")} className={inputClass} />
          </Field>
          <Field label="Description (optional)" className="sm:col-span-2">
            <input value={form.description} onChange={set("description")} className={inputClass} />
          </Field>
          {save.isError ? (
            <p className="text-sm text-primary sm:col-span-2">Could not save. {save.error.message}</p>
          ) : null}
          <Button type="submit" disabled={save.isPending} className="font-bold sm:col-span-2">
            {save.isPending ? "Saving..." : "Save"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}