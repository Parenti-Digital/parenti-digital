import { Pencil } from "lucide-react";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, money } from "@/lib/billing";

export default function IncomeTable({ entries, onEdit, onDelete }) {
  return (
    <div className="mt-6 overflow-x-auto border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Invoice</TableHead>
            <TableHead>Method</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell className="whitespace-nowrap">{formatDate(entry.date)}</TableCell>
              <TableCell>{entry.client}</TableCell>
              <TableCell>{entry.description}</TableCell>
              <TableCell className="whitespace-nowrap">{entry.invoice_number}</TableCell>
              <TableCell>{entry.method}</TableCell>
              <TableCell className="text-right font-bold">{money(entry.amount)}</TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    aria-label={`Edit income from ${entry.client}`}
                    onClick={() => onEdit(entry)}
                    className="inline-flex h-[36px] w-[36px] items-center justify-center border border-border text-muted-foreground hover:border-primary/60 hover:text-primary"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <ConfirmDelete
                    label={`Delete income from ${entry.client}`}
                    title="Delete this income entry?"
                    description={
                      entry.invoice_number
                        ? `This removes ${money(entry.amount)} from your records. ${entry.invoice_number} will still show as paid.`
                        : `This removes ${money(entry.amount)} from your records.`
                    }
                    onConfirm={() => onDelete(entry.id)}
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}