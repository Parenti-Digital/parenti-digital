import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { daysOverdue, formatDate } from "@/lib/billing";
import { sendInvoiceReminder } from "@/lib/billing-fns";

export default function OverdueNotice({ doc, onChanged }) {
  const remind = useServerFn(sendInvoiceReminder);
  const send = useMutation({
    mutationFn: async () => {
      const result = await remind({ data: { id: doc.id } });
      if (!result.sent) throw new Error(result.message);
    },
    onSuccess: () => {
      toast.success(`Reminder sent to ${doc.client_email}`);
      onChanged();
    },
    onError: (error) => toast.error(error.message || "Could not send the reminder."),
  });
  const toggle = useMutation({
    mutationFn: () =>
      base44.entities.BillingDocument.update(doc.id, { reminders_off: !doc.reminders_off }),
    onSuccess: onChanged,
    onError: () => toast.error("Could not change the reminders."),
  });
  const days = daysOverdue(doc);
  const count = doc.reminder_count ?? 0;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2 border border-primary/50 bg-primary/5 px-4 py-3 text-sm">
      <p className="mr-auto">
        <span className="font-bold text-primary">
          {days} {days === 1 ? "day" : "days"} overdue
        </span>
        <span className="text-muted-foreground">
          {" · "}
          {count
            ? `${count} ${count === 1 ? "reminder" : "reminders"} sent, last ${formatDate(doc.last_reminder_date)}`
            : "No reminders sent"}
          {doc.reminders_off ? " · Automatic reminders off" : ""}
        </span>
      </p>
      <Button size="sm" className="font-bold" disabled={send.isPending} onClick={() => send.mutate()}>
        {send.isPending ? "Sending..." : "Send reminder now"}
      </Button>
      <Button size="sm" variant="outline" disabled={toggle.isPending} onClick={() => toggle.mutate()}>
        {doc.reminders_off ? "Turn reminders on" : "Turn reminders off"}
      </Button>
    </div>
  );
}