import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import { formatDate, money } from "@/lib/billing";
import { frequencies, setPaused } from "@/lib/recurring";

export default function RecurringRow({ schedule, onEdit, onChanged }) {
  const run = useMutation({
    mutationFn: (action) => action(),
    onSuccess: onChanged,
    onError: () => toast.error("Could not save that change."),
  });
  const paused = schedule.status === "paused";
  const client = schedule.organization || schedule.client_name;

  return (
    <li className="bg-background p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-bold">{client}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {schedule.items.map((item) => item.description).join("; ")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {frequencies[schedule.frequency]} ·{" "}
            {paused ? <span className="text-yellow-400">Paused</span> : `Next ${formatDate(schedule.next_date)}`} ·{" "}
            {schedule.auto_send === false ? "Saved as a draft" : "Emailed automatically"}
          </p>
        </div>
        <p className="font-display text-lg font-bold">{money(schedule.total)}</p>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => onEdit(schedule)}>
          Edit
        </Button>
        <Button size="sm" variant="outline" disabled={run.isPending} onClick={() => run.mutate(() => setPaused(schedule, !paused))}>
          {paused ? "Resume" : "Pause"}
        </Button>
        <div className="ml-auto">
          <ConfirmDelete
            label={`Delete recurring invoice for ${client}`}
            title="Delete this recurring invoice?"
            description="No more invoices will be created from it. Invoices already created stay."
            onConfirm={() => run.mutate(() => base44.entities.RecurringInvoice.delete(schedule.id))}
          />
        </div>
      </div>
    </li>
  );
}