import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FullTerms({ sections, offset }) {
  const [allOpen, setAllOpen] = useState(false);

  return (
    <section className="mt-10 border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold">Full terms</h2>
        <Button type="button" size="sm" variant="outline" onClick={() => setAllOpen(!allOpen)}>
          {allOpen ? "Close all" : "Open all"}
        </Button>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        These are part of this contract, including limits on Parenti Digital's liability. Select any
        heading to read it before you sign.
      </p>
      {/* The key resets every row when "Open all" or "Close all" is used. */}
      <div key={String(allOpen)} className="mt-4 divide-y divide-border border-y border-border">
        {sections.map((section, index) => (
          <details key={index} open={allOpen} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-[15px] font-semibold hover:text-primary [&::-webkit-details-marker]:hidden">
              {offset + index + 1}. {section.heading}
              <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="whitespace-pre-wrap break-words pb-4 text-sm leading-relaxed text-muted-foreground">
              {section.body}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}