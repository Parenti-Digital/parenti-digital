import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import CopyPaymentLink from "@/components/admin/CopyPaymentLink";
import OverdueNotice from "@/components/admin/OverdueNotice";
import { daysOverdue, formatDate, markInvoiceUnpaid, money } from "@/lib/billing";
import { buildBillingPdf } from "@/lib/billing-pdf";

const statusOptions = {
  quote: ["draft", "sent", "accepted", "declined"],
  invoice: ["draft", "sent"],
};

export default function BillingRow({ doc, onAction, onChanged }) {
  const run = useMutation({
    mutationFn: (action) => action(),
    onSuccess: onChanged,
    onError: (error) => toast.error(error.message || "Could not save that change."),
  });
  const isPaid = doc.status === "paid";
  const dueLabel = doc.type === "quote" ? "Valid until" : "Due";

  return (
    <li className="bg-background p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-bold">
            {doc.number} · {doc.client_name}
            {doc.organization ? (
              <span className="text-muted-foreground"> · {doc.organization}</span>
            ) : null}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Issued {formatDate(doc.issue_date)}
            {doc.due_date ? ` · ${dueLabel} ${formatDate(doc.due_date)}` : ""}
            {isPaid ? ` · Paid ${doc.paid_checkout_id ? "online " : ""}${formatDate(doc.paid_date)}` : ""}
          </p>
        </div>
        <p className="font-display text-lg font-bold">{money(doc.total)}</p>
      </div>
      {daysOverdue(doc) > 0 ? <OverdueNotice doc={doc} onChanged={onChanged} /> : null}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {isPaid ? (
          <span className="border border-green-500/50 px-3 py-1.5 text-sm text-green-400">Paid</span>
        ) : (
          <select
            aria-label={`Status for ${doc.number}`}
            value={doc.status}
            disabled={run.isPending}
            onChange={(event) => {
              const status = event.target.value;
              run.mutate(() => base44.entities.BillingDocument.update(doc.id, { status }));
            }}
            className="h-[36px] border border-border bg-background px-2 text-sm capitalize focus:border-primary focus:outline-none"
          >
            {statusOptions[doc.type].map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        )}
        <Button size="sm" className="font-bold" onClick={() => onAction("send", doc)}>
          {doc.sent_at ? "Email again" : "Email"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={async () => (await buildBillingPdf(doc)).save(`${doc.number}.pdf`)}
        >
          PDF
        </Button>
        {isPaid ? (
          <Button size="sm" variant="outline" disabled={run.isPending} onClick={() => run.mutate(() => markInvoiceUnpaid(doc))}>
            Undo payment
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => onAction("edit", doc)}>
            Edit
          </Button>
        )}
        {doc.type === "quote" ? (
          doc.contract_id ? (
            <Button asChild size="sm" variant="outline">
              <Link to="/admin/contracts">View contract</Link>
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => onAction("contract", doc)}>
              Create contract
            </Button>
          )
        ) : null}
        {doc.type === "invoice" && !isPaid ? (
          <>
            <CopyPaymentLink id={doc.id} />
            <Button size="sm" variant="outline" onClick={() => onAction("pay", doc)}>
              Mark paid
            </Button>
          </>
        ) : null}
        <div className="ml-auto">
          <ConfirmDelete
            label={`Delete ${doc.number}`}
            title={`Delete ${doc.number}?`}
            description={
              isPaid
                ? "This cannot be undone. The payment stays in your income records."
                : "This cannot be undone."
            }
            onConfirm={() => run.mutate(() => base44.entities.BillingDocument.delete(doc.id))}
          />
        </div>
      </div>
    </li>
  );
}