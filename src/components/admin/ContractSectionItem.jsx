import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import Field, { inputClass } from "@/components/admin/Field";
import { sectionHasBlanks } from "@/lib/contracts";

export default function ContractSectionItem({ number, section, onChange, onRemove }) {
  const [open, setOpen] = useState(!section.detail || !section.heading);

  return (
    <details
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      // A required field left empty in a closed section has to be visible to be fixed.
      onInvalidCapture={(event) => {
        event.currentTarget.open = true;
      }}
      className="group border border-border"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4 text-sm font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
        <span className="flex-1">
          {number}. {section.heading || "New section"}
        </span>
        {sectionHasBlanks(section) ? (
          <span className="text-xs font-normal text-yellow-400">Fill in [brackets]</span>
        ) : null}
        <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-3 px-4 pb-4">
        <Field label="Heading">
          <input
            required
            value={section.heading}
            onChange={(event) => onChange({ heading: event.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Terms">
          <textarea
            required
            rows={section.detail ? 8 : 5}
            value={section.body}
            onChange={(event) => onChange({ body: event.target.value })}
            className={`${inputClass} h-auto py-2`}
          />
        </Field>
        <Button type="button" size="sm" variant="outline" disabled={!onRemove} onClick={onRemove}>
          Remove section
        </Button>
      </div>
    </details>
  );
}