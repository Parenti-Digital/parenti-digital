import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getPaymentLink } from "@/lib/billing-fns";

export default function CopyPaymentLink({ id }) {
  const getLink = useServerFn(getPaymentLink);
  const copy = useMutation({
    mutationFn: () => getLink({ data: { id } }),
    onSuccess: async (link) => {
      try {
        await navigator.clipboard.writeText(link);
        toast.success("Payment link copied");
      } catch {
        // Browsers can block copying, so show the link to copy by hand.
        toast(link, { duration: 30000 });
      }
    },
    onError: (error) => toast.error(error.message || "Could not create the payment link."),
  });

  return (
    <Button size="sm" variant="outline" disabled={copy.isPending} onClick={() => copy.mutate()}>
      {copy.isPending ? "Copying..." : "Copy payment link"}
    </Button>
  );
}