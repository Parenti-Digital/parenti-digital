import { useEffect, useState } from "react";
import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import InvoiceSummary from "@/components/pay/InvoiceSummary";
import PayForm from "@/components/pay/PayForm";
import { formatDate } from "@/lib/billing";
import { getPayableInvoice } from "@/lib/pay-fns";
import { BRAND } from "@/lib/services-data";

const isToken = (value) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

export const Route = createFileRoute("/_site/pay/$token")({
  loader: async ({ params }) => {
    const invoice = isToken(params.token)
      ? await getPayableInvoice({ data: { token: params.token } })
      : null;
    if (!invoice) throw notFound();
    return invoice;
  },
  headers: () => ({ "cache-control": "private, no-store" }),
  head: () => ({
    meta: [{ title: "Pay Invoice — Parenti Digital" }, { name: "robots", content: "noindex" }],
  }),
  component: PayPage,
});

function PayPage() {
  const invoice = Route.useLoaderData();
  const { token } = Route.useParams();
  const router = useRouter();
  const [submitted, setSubmitted] = useState(false);

  // Check until the provider confirms the payment, for up to a minute.
  useEffect(() => {
    if (!submitted || invoice.paid) return undefined;
    router.invalidate();
    let checks = 0;
    const timer = setInterval(() => {
      checks += 1;
      if (checks >= 12) clearInterval(timer);
      router.invalidate();
    }, 5000);
    return () => clearInterval(timer);
  }, [submitted, invoice.paid, router]);

  return (
    <section className="mx-auto max-w-2xl px-5 py-14 lg:py-20">
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.02em]">
        Invoice {invoice.number}
      </h1>
      <div className="mt-3">
        <InvoiceSummary invoice={invoice} />
      </div>
      {invoice.paid ? (
        <p role="status" className="mt-8 border border-border bg-card p-5 font-semibold">
          Paid{invoice.paid_date ? ` on ${formatDate(invoice.paid_date)}` : ""}. Thank you.
        </p>
      ) : submitted ? (
        <p role="status" className="mt-8 border border-border bg-card p-5">
          Your payment was submitted and is being confirmed. Please don't pay again. You'll get a
          receipt by email once it's confirmed.
        </p>
      ) : invoice.payable ? (
        <PayForm
          token={token}
          total={invoice.total}
          onSubmitted={() => setSubmitted(true)}
          onStale={() => router.invalidate()}
        />
      ) : null}
      <p className="mt-8 text-sm text-muted-foreground">
        Questions about this invoice? Write to{" "}
        <a href={BRAND.emailHref} className="text-primary underline-offset-4 hover:underline">
          {BRAND.email}
        </a>
        .
      </p>
    </section>
  );
}