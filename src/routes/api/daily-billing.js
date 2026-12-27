import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { runDailyBilling } from "@/lib/daily-billing.server";

export const Route = createFileRoute("/api/daily-billing")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }
        const summary = await runDailyBilling(context.getBase44().asServiceRole);
        return Response.json(summary, { status: summary.failed ? 500 : 200 });
      },
    },
  },
});