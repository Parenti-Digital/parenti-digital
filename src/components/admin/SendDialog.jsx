import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { money } from "@/lib/billing";
import { sendBillingDocument } from "@/lib/billing-fns";
import { buildBillingPdf } from "@/lib/billing-pdf";

export default function SendDialog({ doc, onClose, onSaved }) {
  const sendDocument = useServerFn(sendBillingDocument);
  const send = useMutation({
    mutationFn: async () => {
      const pdf = await buildBillingPdf(doc);
      const pdfBase64 = pdf.output("datauristring").split(",")[1];
      const result = await sendDocument({ data: { id: doc.id, pdfBase64 } });
      if (!result.sent) throw new Error(result.message);
    },
    onSuccess: () => {
      toast.success(`${doc.number} sent to ${doc.client_email}`);
      onSaved();
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Email {doc.number}?</DialogTitle>
          <DialogDescription>
            {doc.client_email} will get a branded email for {money(doc.total)} with the PDF attached
            {doc.type === "invoice" && doc.status !== "paid" ? " and a link to pay online" : ""}.
          </DialogDescription>
        </DialogHeader>
        {send.isError ? (
          <p className="text-sm text-primary">Could not send. {send.error.message}</p>
        ) : null}
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={send.isPending} onClick={() => send.mutate()} className="font-bold">
            {send.isPending ? "Sending..." : "Send email"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}