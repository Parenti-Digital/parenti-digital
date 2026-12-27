import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import PrivateFileLink from "@/components/admin/PrivateFileLink";
import { formatDate, money } from "@/lib/billing";

export default function ExpenseList({ expenses, onEdit, onChanged }) {
  const remove = useMutation({
    mutationFn: (id) => base44.entities.Expense.delete(id),
    onSuccess: onChanged,
    onError: () => toast.error("Could not delete this expense."),
  });

  return (
    <ul className="grid gap-px border border-border bg-border">
      {expenses.map((expense) => (
        <li key={expense.id} className="flex flex-wrap items-center justify-between gap-4 bg-background p-5">
          <div>
            <p className="font-bold">
              {expense.vendor} <span className="text-muted-foreground">· {expense.category}</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {[formatDate(expense.date), expense.description].filter(Boolean).join(" · ")}
            </p>
            {expense.receipt_uri ? (
              <div className="mt-2">
                <PrivateFileLink uri={expense.receipt_uri}>View receipt</PrivateFileLink>
              </div>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <p className="mr-3 font-display text-lg font-bold">{money(expense.amount)}</p>
            <Button size="sm" variant="outline" onClick={() => onEdit(expense)}>
              Edit
            </Button>
            <ConfirmDelete
              label={`Delete expense from ${expense.vendor}`}
              title="Delete this expense?"
              description={`This removes ${money(expense.amount)} paid to ${expense.vendor} from your records.`}
              onConfirm={() => remove.mutate(expense.id)}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}