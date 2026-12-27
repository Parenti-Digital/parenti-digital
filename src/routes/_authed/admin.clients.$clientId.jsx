import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ClientForm from "@/components/admin/ClientForm";
import ClientHistory from "@/components/admin/ClientHistory";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import ListState from "@/components/admin/ListState";
import PageTitle from "@/components/admin/PageTitle";

export const Route = createFileRoute("/_authed/admin/clients/$clientId")({
  head: () => ({ meta: [{ title: "Client — Parenti Digital" }] }),
  component: ClientPage,
});

function ClientPage() {
  const { clientId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const query = useQuery({
    queryKey: ["clients", clientId],
    queryFn: () => base44.entities.Client.get(clientId),
  });
  const remove = useMutation({
    mutationFn: () => base44.entities.Client.delete(clientId),
    onSuccess: async () => {
      await navigate({ to: "/admin/clients" });
      queryClient.removeQueries({ queryKey: ["clients", clientId] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
    },
    onError: () => toast.error("Could not delete this client."),
  });
  const client = query.data;

  return (
    <>
      <Link to="/admin/clients" className="mb-4 inline-block text-sm text-muted-foreground hover:text-primary">
        ← All clients
      </Link>
      <ListState query={query}>
        {client ? (
          <>
            <PageTitle title={client.name}>
              <Button variant="outline" onClick={() => setEditing(true)}>
                Edit
              </Button>
              <ConfirmDelete
                label={`Delete ${client.name}`}
                title={`Delete ${client.name}?`}
                description="Their projects, quotes, invoices and contracts stay in the portal. Any recurring invoices keep going until you pause them."
                onConfirm={() => remove.mutate()}
              />
            </PageTitle>
            <div className="space-y-1 text-sm text-muted-foreground">
              {[client.organization, client.address].filter(Boolean).map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p>
                <a href={`mailto:${client.email}`} className="hover:text-primary">{client.email}</a>
                {client.phone ? (
                  <>
                    {" · "}
                    <a href={`tel:${client.phone.replace(/[^\d+]/g, "")}`} className="hover:text-primary">{client.phone}</a>
                  </>
                ) : null}
              </p>
            </div>
            {client.notes ? (
              <p className="mt-4 max-w-3xl whitespace-pre-line border-l border-primary/40 pl-4 text-sm">{client.notes}</p>
            ) : null}
            <ClientHistory clientId={clientId} />
            {editing ? (
              <ClientForm
                client={client}
                onClose={() => setEditing(false)}
                onSaved={() => {
                  queryClient.invalidateQueries();
                  setEditing(false);
                }}
              />
            ) : null}
          </>
        ) : null}
      </ListState>
    </>
  );
}