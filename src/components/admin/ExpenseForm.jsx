import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import Field, { inputClass } from "@/components/admin/Field";
import FormDialog from "@/components/admin/FormDialog";
import PrivateFileLink from "@/components/admin/PrivateFileLink";
import UploadButton from "@/components/admin/UploadButton";
import { today } from "@/lib/billing";
import { expenseCategories } from "@/lib/expenses";

// `expense` is a saved record, or {} for a new one.
export default function ExpenseForm({ expense, onClose, onSaved }) {
  const [form, setForm] = useState({
    date: expense.date || today(),
    vendor: expense.vendor || "",
    category: expense.category || "",
    description: expense.description || "",
    amount: expense.amount ?? "",
    receipt_uri: expense.receipt_uri || null,
    receipt_name: expense.receipt_name || null,
  });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const setReceipt = (receipt_uri, receipt_name) =>
    setForm((prev) => ({ ...prev, receipt_uri, receipt_name }));
  const save = useMutation({
    mutationFn: () => {
      const data = { ...form, amount: Number(form.amount) };
      return expense.id
        ? base44.entities.Expense.update(expense.id, data)
        : base44.entities.Expense.create(data);
    },
    onSuccess: onSaved,
  });

  return (
    <FormDialog title={expense.id ? "Edit expense" : "Add expense"} save={save} onClose={onClose}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date paid">
          <input type="date" required value={form.date} onChange={set("date")} className={inputClass} />
        </Field>
        <Field label="Amount ($)">
          <input type="number" step="0.01" required value={form.amount} onChange={set("amount")} className={inputClass} />
        </Field>
        <Field label="Paid to">
          <input required value={form.vendor} onChange={set("vendor")} className={inputClass} />
        </Field>
        <Field label="Category">
          <select required value={form.category} onChange={set("category")} className={inputClass}>
            <option value="">Choose a category</option>
            {expenseCategories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </Field>
        <Field label="Description (optional)" className="sm:col-span-2">
          <input value={form.description} onChange={set("description")} className={inputClass} />
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <UploadButton
          label={form.receipt_uri ? "Replace receipt" : "Add receipt"}
          accept="image/*,application/pdf"
          onUploaded={(file) => setReceipt(file.file_uri, file.name)}
        />
        {form.receipt_uri ? (
          <>
            <PrivateFileLink uri={form.receipt_uri}>{form.receipt_name || "Receipt"}</PrivateFileLink>
            <Button type="button" size="sm" variant="ghost" onClick={() => setReceipt(null, null)}>
              Remove
            </Button>
          </>
        ) : null}
      </div>
    </FormDialog>
  );
}