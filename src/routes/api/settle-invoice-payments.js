import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { settlePending } from "@/lib/invoice-payments.server";

export const Route = createFileRoute("/api/settle-invoice-payments")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }
        const { checkout_id } = await request.json();
        const admin = context.getBase44().asServiceRole;
        if (checkout_id) await settlePending(admin, { checkout_id: String(checkout_id) }, 1);
        // Also picks up any payment whose own event was missed.
        await settlePending(admin, {}, 50);
        return Response.json({ settled: true });
      },
    },
  },
});