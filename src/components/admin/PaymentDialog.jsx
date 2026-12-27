import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Field, { inputClass } from "@/components/admin/Field";
import { markInvoicePaid, money, today } from "@/lib/billing";

export default function PaymentDialog({ invoice, onClose, onSaved }) {
  const [date, setDate] = useState(today());
  const [method, setMethod] = useState("");
  const save = useMutation({
    mutationFn: () => markInvoicePaid(invoice, { date, method }),
    onSuccess: onSaved,
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mark {invoice.number} as paid</DialogTitle>
          <DialogDescription>
            Adds {money(invoice.total)} to your income for the year it was received.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
          className="space-y-4"
        >
          <Field label="Date received">
            <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} className={inputClass} />
          </Field>
          <Field label="Payment method (optional)">
            <input placeholder="Check, Zelle, card" value={method} onChange={(event) => setMethod(event.target.value)} className={inputClass} />
          </Field>
          {save.isError ? (
            <p className="text-sm text-primary">Could not save. {save.error.message}</p>
          ) : null}
          <Button type="submit" disabled={save.isPending} className="w-full font-bold">
            {save.isPending ? "Saving..." : "Record payment"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}