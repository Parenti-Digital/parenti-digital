import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import InviteUserForm from "@/components/admin/InviteUserForm";
import ListState from "@/components/admin/ListState";

export const Route = createFileRoute("/_authed/admin/users")({
  head: () => ({ meta: [{ title: "Users — Parenti Digital" }] }),
  component: UsersPage,
});

function UsersPage() {
  const { user: me } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-users"],
    queryFn: () => base44.entities.User.list(),
  });
  const options = {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }),
    onError: (error) => toast.error(error.message || "Could not update this user."),
  };
  const changeRole = useMutation({
    mutationFn: ({ id, role }) => base44.entities.User.update(id, { role }),
    ...options,
  });
  const remove = useMutation({
    mutationFn: (id) => base44.entities.User.delete(id),
    ...options,
  });

  return (
    <>
      <h1 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Users</h1>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">
        Admins can see and change everything in this portal, including income. Invited people appear
        here once they join.
      </p>
      <InviteUserForm />
      <ListState query={query} empty={query.data?.length === 0 ? "No users yet." : null}>
        <ul className="mt-6 grid gap-px border border-border bg-border">
          {query.data?.map((user) => (
            <li
              key={user.id}
              className="flex flex-wrap items-center justify-between gap-4 bg-background p-5"
            >
              <div>
                <p className="font-bold">{user.full_name || user.email}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              {user.id === me.id ? (
                <span className="text-sm text-muted-foreground">You ({user.role})</span>
              ) : (
                <div className="flex items-center gap-3">
                  <select
                    aria-label={`Access for ${user.email}`}
                    value={user.role}
                    disabled={changeRole.isPending}
                    onChange={(event) =>
                      changeRole.mutate({ id: user.id, role: event.target.value })
                    }
                    className="h-[36px] border border-border bg-background px-2 text-sm focus:border-primary focus:outline-none"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  <ConfirmDelete
                    label={`Remove ${user.email}`}
                    title="Remove this user?"
                    description={`${user.email} will lose access to the site's portal.`}
                    onConfirm={() => remove.mutate(user.id)}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      </ListState>
    </>
  );
}