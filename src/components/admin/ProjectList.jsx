import { Link } from "@tanstack/react-router";
import { formatDate, money, today } from "@/lib/billing";
import { openStatuses, projectStatuses } from "@/lib/projects";

export default function ProjectList({ projects }) {
  return (
    <ul className="grid gap-px border border-border bg-border">
      {projects.map((project) => {
        const tasks = project.tasks ?? [];
        const late =
          project.due_date && project.due_date < today() && openStatuses.includes(project.status);
        const status = projectStatuses[project.status];
        return (
          <li key={project.id}>
            <Link
              to="/admin/projects/$projectId"
              params={{ projectId: project.id }}
              className="flex flex-wrap items-start justify-between gap-4 bg-background p-5 transition-colors hover:bg-card"
            >
              <span>
                <span className="block font-bold">{project.name}</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {project.organization || project.client_name}
                  {tasks.length ? ` · ${tasks.filter((task) => task.done).length} of ${tasks.length} tasks done` : ""}
                  {project.due_date ? (
                    <span className={late ? "font-bold text-primary" : ""}>
                      {" · "}
                      {late ? "Late, was due" : "Due"} {formatDate(project.due_date)}
                    </span>
                  ) : null}
                </span>
              </span>
              <span className="flex items-center gap-4">
                <span className="font-display text-lg font-bold">{money(project.value)}</span>
                <span className={`border px-3 py-1.5 text-sm ${status.className}`}>{status.label}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}