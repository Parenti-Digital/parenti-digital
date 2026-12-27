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
import { sendContract } from "@/lib/contract-fns";
import { hasBlanks } from "@/lib/contracts";
import { BRAND } from "@/lib/services-data";

export default function SendContractDialog({ contract, onClose, onSaved }) {
  const sendToClient = useServerFn(sendContract);
  const send = useMutation({
    mutationFn: async () => {
      const result = await sendToClient({ data: { id: contract.id } });
      if (!result.sent) throw new Error(result.message);
    },
    onSuccess: () => {
      toast.success(`${contract.number} sent to ${contract.client_email}`);
      onSaved();
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Email {contract.number} for signature?</DialogTitle>
          <DialogDescription>
            {contract.client_email} will get a link to read and sign it. Sending also signs it for
            Parenti Digital as {BRAND.owner}.
          </DialogDescription>
        </DialogHeader>
        {hasBlanks(contract) ? (
          <p className="border border-yellow-400/50 px-4 py-3 text-sm text-yellow-400">
            This contract still has text in [brackets]. Check that you filled everything in.
          </p>
        ) : null}
        {send.isError ? (
          <p className="text-sm text-primary">Could not send. {send.error.message}</p>
        ) : null}
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={send.isPending} onClick={() => send.mutate()} className="font-bold">
            {send.isPending ? "Sending..." : "Sign and send"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}