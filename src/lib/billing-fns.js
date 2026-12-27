import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { formatDate, money } from "@/lib/billing";
import { BRAND } from "@/lib/services-data";

export const sendBillingDocument = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(100), pdfBase64: z.string().min(1).max(4_000_000) }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      setResponseStatus(403);
      throw new Error("Forbidden");
    }
    const base44 = context.getBase44();
    const doc = await base44.entities.BillingDocument.get(data.id);
    const isQuote = doc.type === "quote";

    const result = await base44.asServiceRole.integrations.Core.SendEmail({
      to: doc.client_email,
      from_name: "Parenti Digital",
      template_name: "BillingDocument",
      category: "transactional",
      variables: {
        doc_label: isQuote ? "Quote" : "Invoice",
        doc_word: doc.type,
        number: doc.number,
        client_name: doc.client_name,
        date_label: isQuote ? "Valid until" : "Due date",
        due_date: formatDate(doc.due_date) || (isQuote ? "Open" : "On receipt"),
        total: money(doc.total),
        notes: doc.notes || "",
        contact_url: BRAND.emailHref,
        contact_email: BRAND.email,
      },
      attachments: [{ filename: `${doc.number}.pdf`, content: data.pdfBase64 }],
    });
    if (result?.success === false) {
      return { sent: false, message: result.message || "The email could not be delivered." };
    }

    await base44.entities.BillingDocument.update(doc.id, {
      sent_at: new Date().toISOString(),
      ...(doc.status === "draft" ? { status: "sent" } : {}),
    });
    return { sent: true };
  });