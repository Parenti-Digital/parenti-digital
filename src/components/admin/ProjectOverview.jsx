import { Link } from "@tanstack/react-router";
import { formatDate } from "@/lib/billing";
import { projectStatuses } from "@/lib/projects";

export default function ProjectOverview({ project }) {
  const status = projectStatuses[project.status];
  const client = project.organization || project.client_name;
  const dates = [
    project.start_date ? `Started ${formatDate(project.start_date)}` : null,
    project.due_date ? `Due ${formatDate(project.due_date)}` : "No deadline set",
  ].filter(Boolean);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <span className={`border px-3 py-1.5 ${status.className}`}>{status.label}</span>
        {project.client_id ? (
          <Link to="/admin/clients/$clientId" params={{ clientId: project.client_id }} className="font-semibold text-foreground underline underline-offset-4 hover:text-primary">
            {client}
          </Link>
        ) : (
          <span>{client}</span>
        )}
        <span>{dates.join(" · ")}</span>
        {project.contract_id ? (
          <Link to="/admin/contracts" className="underline underline-offset-4 hover:text-primary">
            View contracts
          </Link>
        ) : null}
      </div>
      {project.description ? (
        <p className="mt-5 max-w-3xl whitespace-pre-line text-sm leading-relaxed">{project.description}</p>
      ) : null}
      {project.notes ? (
        <p className="mt-4 max-w-3xl whitespace-pre-line border-l border-primary/40 pl-4 text-sm text-muted-foreground">
          {project.notes}
        </p>
      ) : null}
    </>
  );
}