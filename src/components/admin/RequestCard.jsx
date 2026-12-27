import { Mail, Phone } from "lucide-react";
import ConfirmDelete from "@/components/admin/ConfirmDelete";

export const requestStatuses = ["new", "contacted", "quoted", "won", "lost"];

const statusStyles = {
  new: "border-primary/60 text-primary",
  contacted: "border-yellow-500/50 text-yellow-400",
  quoted: "border-purple-500/50 text-purple-300",
  won: "border-green-500/50 text-green-400",
  lost: "border-border text-muted-foreground",
};

export default function RequestCard({ request, onStatusChange, onDelete }) {
  return (
    <article className="bg-background p-5 lg:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold tracking-[-0.01em]">
            {request.name}
            {request.organization ? (
              <span className="text-muted-foreground"> · {request.organization}</span>
            ) : null}
          </h2>
          <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.16em] text-muted-foreground">
            {request.service || "No service selected"}
            {request.budget ? ` · ${request.budget}` : ""}
            {request.timeline ? ` · ${request.timeline}` : ""}
          </p>
        </div>
        <span
          className={`inline-flex items-center border px-2 py-1 font-mono text-[11px] uppercase tracking-[0.18em] ${
            statusStyles[request.status] || statusStyles.new
          }`}
        >
          {request.status || "new"}
        </span>
      </div>

      <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-foreground/85">
        {request.message}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <a
          href={`mailto:${request.email}`}
          className="inline-flex min-h-[36px] items-center gap-2 text-xs text-muted-foreground hover:text-primary"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          {request.email}
        </a>
        {request.phone ? (
          <a
            href={`tel:${request.phone.replace(/[^\d+]/g, "")}`}
            className="inline-flex min-h-[36px] items-center gap-2 text-xs text-muted-foreground hover:text-primary"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            {request.phone}
          </a>
        ) : null}
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground/70">
          {request.created_date
            ? new Date(request.created_date).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "America/Chicago",
              })
            : ""}
        </span>

        <div className="ml-auto flex items-center gap-3">
          <select
            aria-label={`Status for ${request.name}`}
            value={request.status || "new"}
            onChange={(event) => onStatusChange(request.id, event.target.value)}
            className="h-[36px] border border-border bg-background px-2 font-mono text-[12px] uppercase tracking-[0.16em] text-foreground focus:border-primary focus:outline-none"
          >
            {requestStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <ConfirmDelete
            label={`Delete request from ${request.name}`}
            title="Delete this request?"
            description={`This permanently removes the submission from ${request.name}. This cannot be undone.`}
            onConfirm={() => onDelete(request.id)}
          />
        </div>
      </div>
    </article>
  );
}