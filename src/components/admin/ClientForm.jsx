import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Field, { inputClass } from "@/components/admin/Field";
import FormDialog from "@/components/admin/FormDialog";
import { saveClient } from "@/lib/clients";

// `client` is a saved record, or {} for a new one.
export default function ClientForm({ client, onClose, onSaved }) {
  const [form, setForm] = useState({
    name: client.name || "",
    email: client.email || "",
    phone: client.phone || "",
    organization: client.organization || "",
    address: client.address || "",
    notes: client.notes || "",
  });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const save = useMutation({ mutationFn: () => saveClient(client.id, form), onSuccess: onSaved });

  return (
    <FormDialog title={client.id ? "Edit client" : "New client"} save={save} onClose={onClose}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <input required value={form.name} onChange={set("name")} className={inputClass} />
        </Field>
        <Field label="Email">
          <input type="email" required value={form.email} onChange={set("email")} className={inputClass} />
        </Field>
        <Field label="Organization (optional)">
          <input value={form.organization} onChange={set("organization")} className={inputClass} />
        </Field>
        <Field label="Phone (optional)">
          <input type="tel" value={form.phone} onChange={set("phone")} className={inputClass} />
        </Field>
        <Field label="Address (optional)" className="sm:col-span-2">
          <input value={form.address} onChange={set("address")} className={inputClass} />
        </Field>
        <Field label="Notes (optional)" className="sm:col-span-2">
          <textarea rows={4} value={form.notes} onChange={set("notes")} className={`${inputClass} h-auto py-2`} />
        </Field>
      </div>
    </FormDialog>
  );
}