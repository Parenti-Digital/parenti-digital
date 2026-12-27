import { Link } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import { base44 } from "@/api/base44Client";

const tabs = [
  { to: "/admin", label: "Dashboard", exact: true },
  { to: "/admin/requests", label: "Requests" },
  { to: "/admin/clients", label: "Clients" },
  { to: "/admin/billing", label: "Quotes & invoices" },
  { to: "/admin/contracts", label: "Contracts" },
  { to: "/admin/projects", label: "Projects" },
  { to: "/admin/recurring", label: "Recurring" },
  { to: "/admin/payments", label: "Payments" },
  { to: "/admin/income", label: "Income" },
  { to: "/admin/expenses", label: "Expenses" },
  { to: "/admin/users", label: "Users" },
];

const actionClass =
  "inline-flex min-h-[40px] items-center gap-2 border border-border px-4 font-mono text-[12px] uppercase tracking-[0.2em] text-muted-foreground hover:border-primary/60 hover:text-primary";

export default function AdminHeader() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
        <p className="mono-label text-primary">Owner portal</p>
        <div className="flex items-center gap-3">
          <Link to="/" className={actionClass}>
            View site
          </Link>
          <button type="button" onClick={() => base44.auth.logout("/")} className={actionClass}>
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
      <nav aria-label="Portal" className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-5">
        {tabs.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            activeOptions={{ exact: !!tab.exact }}
            className="inline-flex min-h-[44px] shrink-0 items-center border-b-2 text-sm font-semibold transition-colors"
            activeProps={{ className: "border-primary text-foreground" }}
            inactiveProps={{
              className: "border-transparent text-muted-foreground hover:text-primary",
            }}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}