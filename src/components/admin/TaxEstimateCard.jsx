import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Field, { inputClass } from "@/components/admin/Field";
import { money } from "@/lib/billing";
import { estimateTaxes, saveTaxSettings } from "@/lib/taxes";

const fields = [
  { key: "expenses", label: "Other expenses ($)", step: "0.01" },
  { key: "federal_rate", label: "Federal rate (%)", step: "0.01", max: 100 },
  { key: "state_rate", label: "State rate (%)", step: "0.01", max: 100 },
];

export default function TaxEstimateCard({ settings, income, loggedExpenses }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    expenses: settings.expenses ?? 0,
    federal_rate: settings.federal_rate ?? 0,
    state_rate: settings.state_rate ?? 0,
  });
  const values = Object.fromEntries(
    Object.entries(form).map(([key, value]) => [key, Number(value)]),
  );
  const estimate = estimateTaxes({
    year: settings.year,
    income,
    ...values,
    expenses: loggedExpenses + values.expenses,
  });
  const save = useMutation({
    mutationFn: () => saveTaxSettings(settings, values),
    onSuccess: () => {
      toast.success("Tax settings saved");
      return queryClient.invalidateQueries({ queryKey: ["tax-settings", settings.year] });
    },
    onError: () => toast.error("Could not save the tax settings."),
  });
  const lines = [
    ["Expenses from the Expenses page", loggedExpenses],
    ["Profit after expenses", estimate.profit],
    ["Self-employment tax", estimate.selfEmployment],
    ["Federal income tax", estimate.federal],
    ["State income tax", estimate.state],
  ];

  return (
    <>
      <p className="mt-2 font-display text-3xl font-extrabold">{money(estimate.total)}</p>
      <dl className="mt-4 space-y-2 text-sm">
        {lines.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-semibold">{money(value)}</dd>
          </div>
        ))}
      </dl>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate();
        }}
        className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-3"
      >
        {fields.map(({ key, label, ...props }) => (
          <Field key={key} label={label}>
            <input
              type="number"
              min="0"
              required
              value={form[key]}
              onChange={(event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))}
              className={inputClass}
              {...props}
            />
          </Field>
        ))}
        <Button type="submit" disabled={save.isPending} className="font-bold sm:col-span-3">
          {save.isPending ? "Saving..." : "Save tax settings"}
        </Button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">
        A planning estimate for an LLC taxed as a sole proprietorship. Expenses count in full, though
        some, like meals, are only partly deductible. It leaves out other household income, credits and most deductions. Confirm the amount with a tax professional.
      </p>
    </>
  );
}