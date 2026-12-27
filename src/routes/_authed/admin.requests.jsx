import { useCallback, useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import RequestCard, { requestStatuses } from "@/components/admin/RequestCard";

export const Route = createFileRoute("/_authed/admin/requests")({
  head: () => ({
    meta: [{ title: "Service Requests — Parenti Digital" }],
  }),
  component: RequestsPage,
});

function RequestsPage() {
  const queryClient = useQueryClient();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = filter === "all" ? {} : { status: filter };
      const page = await base44.entities.ServiceRequest.filter(query, {
        sort: "-created_date",
        limit: 100,
      });
      setRequests(page.items ?? []);
    } catch (err) {
      setError("Could not load requests.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const refreshDashboard = () => queryClient.invalidateQueries({ queryKey: ["dashboard"] });

  const updateStatus = async (id, status) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    await base44.entities.ServiceRequest.update(id, { status });
    refreshDashboard();
  };

  const deleteRequest = async (id) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
    try {
      await base44.entities.ServiceRequest.delete(id);
      refreshDashboard();
    } catch (err) {
      load();
    }
  };

  return (
    <>
      <h1 className="mb-6 font-display text-2xl font-extrabold tracking-[-0.02em]">
        Service requests
      </h1>
      <div className="flex flex-wrap gap-2">
        {["all", ...requestStatuses].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilter(status)}
            className={`inline-flex min-h-[38px] items-center border px-3 font-mono text-[12px] uppercase tracking-[0.18em] transition-colors ${
              filter === status
                ? "border-primary bg-primary font-semibold text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {error ? (
        <p className="mt-6 border border-destructive/60 bg-destructive/10 px-4 py-3 text-sm">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="flex items-center gap-3 py-16 font-mono text-[12px] uppercase tracking-[0.22em] text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" aria-hidden="true" />
          Loading requests
        </div>
      ) : requests.length === 0 ? (
        <div className="mt-8 border border-border bg-card/40 p-8">
          <h2 className="font-display text-lg font-bold">Nothing here yet.</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Requests submitted through the contact form land here.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-px bg-border">
          {requests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              onStatusChange={updateStatus}
              onDelete={deleteRequest}
            />
          ))}
        </div>
      )}
    </>
  );
}