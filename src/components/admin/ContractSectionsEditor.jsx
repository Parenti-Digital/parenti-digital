import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Field, { inputClass } from "@/components/admin/Field";

export default function ContractSectionsEditor({ sections, onChange }) {
  const update = (index, patch) =>
    onChange(sections.map((section, i) => (i === index ? { ...section, ...patch } : section)));

  return (
    <div className="space-y-4">
      {sections.map((section, index) => (
        <div key={index} className="border border-border p-4">
          <div className="flex items-end gap-3">
            <Field label={`Section ${index + 1} heading`} className="flex-1">
              <input
                required
                value={section.heading}
                onChange={(event) => update(index, { heading: event.target.value })}
                className={inputClass}
              />
            </Field>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-[42px] w-[42px]"
              aria-label={`Remove section ${index + 1}`}
              disabled={sections.length === 1}
              onClick={() => onChange(sections.filter((_, i) => i !== index))}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
          <Field label="Terms" className="mt-3">
            <textarea
              required
              rows={4}
              value={section.body}
              onChange={(event) => update(index, { body: event.target.value })}
              className={`${inputClass} h-auto py-2`}
            />
          </Field>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() => onChange([...sections, { heading: "", body: "" }])}
      >
        <Plus aria-hidden="true" />
        Add section
      </Button>
    </div>
  );
}