import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/billing";
import { createInvoiceCheckout } from "@/lib/pay-fns";
import { BRAND } from "@/lib/services-data";

export default function PayForm({ token, total, onSubmitted, onStale }) {
  const createCheckout = useServerFn(createInvoiceCheckout);
  const container = useRef(null);
  const mountRef = useRef(null);
  const [checkout, setCheckout] = useState(null);
  const [starting, setStarting] = useState(false);
  const [canPay, setCanPay] = useState(false);
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    base44.payments.preloadCheckout("wix")?.catch?.(() => {});
  }, []);

  useEffect(() => {
    if (!checkout) return undefined;
    let active = true;
    const fail = (text) => {
      setCheckout(null);
      setCanPay(false);
      setPaying(false);
      setMessage(text);
    };
    base44.payments
      .mountCheckout(container.current, checkout, {
        onReadyChange: (ready) => active && setCanPay(ready),
        onComplete: () => active && onSubmitted(),
        onCancel: () => {
          if (!active) return;
          setPaying(false);
          setMessage("The payment did not go through. Check your details and try again.");
        },
        onError: (error) => {
          if (!active) return;
          // A Base44Error here means the client paid but confirming it failed: never ask again.
          if (error?.name === "Base44Error") onSubmitted();
          else fail("The payment form stopped working and you were not charged. Please try again.");
        },
      })
      .then((mount) => {
        if (active) mountRef.current = mount;
        else mount.destroy();
      })
      .catch(() => active && fail("The payment form could not load. Please try again."));
    return () => {
      active = false;
      mountRef.current?.destroy();
      mountRef.current = null;
    };
  }, [checkout]);

  const start = async () => {
    setStarting(true);
    setMessage("");
    try {
      const created = await createCheckout({ data: { token } });
      if (created) setCheckout(created);
      else onStale();
    } catch {
      setMessage(`Online payment is not available right now. Please write to ${BRAND.email}.`);
    } finally {
      setStarting(false);
    }
  };

  const pay = () => {
    setPaying(true);
    setMessage("");
    mountRef.current?.pay?.();
  };

  return (
    <div className="mt-8">
      {checkout ? (
        <>
          <div ref={container} className="min-h-[200px] bg-foreground p-4 text-background" />
          <Button onClick={pay} disabled={!canPay || paying} className="mt-4 h-12 w-full text-base font-bold">
            {paying ? "Processing..." : canPay ? `Pay ${money(checkout.amount_total / 100)}` : "Loading payment form..."}
          </Button>
        </>
      ) : (
        <Button onClick={start} disabled={starting} className="h-12 w-full text-base font-bold">
          {starting ? "Opening secure payment..." : `Pay ${money(total)} online`}
        </Button>
      )}
      {message ? (
        <p role="alert" className="mt-4 text-sm text-primary">
          {message}
        </p>
      ) : null}
    </div>
  );
}