import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import ClientFields from "@/components/admin/ClientFields";
import Field, { inputClass } from "@/components/admin/Field";
import FormDialog from "@/components/admin/FormDialog";
import { today } from "@/lib/billing";
import { clientDetails, linkClient } from "@/lib/clients";
import { projectStatuses } from "@/lib/projects";

// `project` is a saved record, or {} for a new one.
export default function ProjectForm({ project, onClose, onSaved }) {
  const [form, setForm] = useState({
    ...clientDetails(project),
    name: project.name || "",
    status: project.status || "active",
    start_date: project.id ? project.start_date || "" : today(),
    due_date: project.due_date || "",
    value: project.value ?? "",
    description: project.description || "",
    notes: project.notes || "",
  });
  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  const save = useMutation({
    mutationFn: async () => {
      const data = {
        ...(await linkClient(form)),
        start_date: form.start_date || null,
        due_date: form.due_date || null,
        value: Number(form.value),
      };
      return project.id
        ? base44.entities.Project.update(project.id, data)
        : base44.entities.Project.create({ ...data, tasks: [], files: [] });
    },
    onSuccess: onSaved,
  });

  return (
    <FormDialog title={project.id ? "Edit project" : "New project"} save={save} onClose={onClose}>
      <Field label="Project name">
        <input required value={form.name} onChange={set("name")} className={inputClass} />
      </Field>
      <ClientFields form={form} setForm={setForm} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status">
          <select value={form.status} onChange={set("status")} className={inputClass}>
            {Object.entries(projectStatuses).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Project price ($)">
          <input type="number" min="0" step="0.01" value={form.value} onChange={set("value")} className={inputClass} />
        </Field>
        <Field label="Start date (optional)">
          <input type="date" value={form.start_date} onChange={set("start_date")} className={inputClass} />
        </Field>
        <Field label="Deadline (optional)">
          <input type="date" value={form.due_date} onChange={set("due_date")} className={inputClass} />
        </Field>
      </div>
      <Field label="Description (optional)">
        <textarea rows={3} value={form.description} onChange={set("description")} className={`${inputClass} h-auto py-2`} />
      </Field>
      <Field label="Notes (optional)">
        <textarea rows={4} value={form.notes} onChange={set("notes")} className={`${inputClass} h-auto py-2`} />
      </Field>
    </FormDialog>
  );
}