import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import ContractSectionItem from "@/components/admin/ContractSectionItem";
import { splitSections } from "@/lib/contract-terms";

export default function ContractSectionsEditor({ sections, onChange }) {
  const { key, full, all } = splitSections(sections);
  const groups = [
    { title: "Key terms", hint: "Always shown to your client.", items: key, offset: 0 },
    {
      title: "Full terms",
      hint: "Collapsed on the signing page, and printed in the PDF.",
      items: full,
      offset: key.length,
      detail: true,
    },
  ];
  const add = (detail) =>
    onChange(splitSections([...all, { heading: "", body: "", ...(detail ? { detail } : {}) }]).all);

  return (
    <div className="space-y-8">
      {groups.map(({ title, hint, items, offset, detail }) => (
        <section key={title}>
          <h3 className="font-bold">{title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
          <div className="mt-3 space-y-2">
            {items.map((section, i) => {
              const index = offset + i;
              return (
                <ContractSectionItem
                  key={i}
                  number={index + 1}
                  section={section}
                  onChange={(patch) =>
                    onChange(all.map((item, j) => (j === index ? { ...item, ...patch } : item)))
                  }
                  onRemove={
                    all.length > 1 ? () => onChange(all.filter((_, j) => j !== index)) : undefined
                  }
                />
              );
            })}
          </div>
          <Button type="button" size="sm" variant="outline" className="mt-3" onClick={() => add(detail)}>
            <Plus aria-hidden="true" />
            Add section
          </Button>
        </section>
      ))}
    </div>
  );
}