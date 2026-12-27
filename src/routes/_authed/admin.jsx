import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import AdminHeader from "@/components/admin/AdminHeader";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = Route.useRouteContext();

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-5">
        <p className="mono-label text-primary">Restricted</p>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.02em]">
          This area is for the site owner.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Signed in as {user?.email}. Service requests are visible to the account owner only.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex min-h-[44px] w-fit items-center border border-border px-5 font-mono text-[12px] uppercase tracking-[0.22em] hover:border-primary/60 hover:text-primary"
        >
          Back to the site
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      <main className="mx-auto max-w-6xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  );
}