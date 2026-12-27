import { Plus, X } from "lucide-react";
import { inputClass } from "@/components/admin/Field";
import { itemsTotal, money } from "@/lib/billing";

export const emptyItem = { description: "", quantity: "1", unit_price: "" };

export default function LineItemsEditor({ items, onChange }) {
  const setItem = (index, patch) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm text-muted-foreground">
        Line items (description, quantity, price each)
      </legend>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={index} className="grid grid-cols-[1fr_1.4fr_36px] gap-2 sm:grid-cols-[1fr_80px_120px_36px]">
            <input
              aria-label={`Item ${index + 1} description`}
              placeholder="Description"
              required
              value={item.description}
              onChange={(event) => setItem(index, { description: event.target.value })}
              className={`${inputClass} col-span-3 sm:col-span-1`}
            />
            <input
              aria-label={`Item ${index + 1} quantity`}
              type="number"
              min="0"
              step="any"
              required
              value={item.quantity}
              onChange={(event) => setItem(index, { quantity: event.target.value })}
              className={inputClass}
            />
            <input
              aria-label={`Item ${index + 1} price each`}
              type="number"
              step="0.01"
              placeholder="0.00"
              required
              value={item.unit_price}
              onChange={(event) => setItem(index, { unit_price: event.target.value })}
              className={inputClass}
            />
            <button
              type="button"
              aria-label={`Remove item ${index + 1}`}
              disabled={items.length === 1}
              onClick={() => onChange(items.filter((_, i) => i !== index))}
              className="inline-flex items-center justify-center text-muted-foreground hover:text-primary disabled:opacity-30"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onChange([...items, { ...emptyItem }])}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-primary"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add item
        </button>
        <p className="font-bold">Total {money(itemsTotal(items))}</p>
      </div>
    </fieldset>
  );
}