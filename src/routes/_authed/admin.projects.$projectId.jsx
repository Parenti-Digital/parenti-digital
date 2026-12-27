import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ConfirmDelete from "@/components/admin/ConfirmDelete";
import ListState from "@/components/admin/ListState";
import PageTitle from "@/components/admin/PageTitle";
import ProjectBilling from "@/components/admin/ProjectBilling";
import ProjectFiles from "@/components/admin/ProjectFiles";
import ProjectForm from "@/components/admin/ProjectForm";
import ProjectOverview from "@/components/admin/ProjectOverview";
import ProjectTasks from "@/components/admin/ProjectTasks";
import { deleteProject } from "@/lib/projects";

export const Route = createFileRoute("/_authed/admin/projects/$projectId")({
  head: () => ({ meta: [{ title: "Project — Parenti Digital" }] }),
  component: ProjectPage,
});

function ProjectPage() {
  const { projectId } = Route.useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const queryKey = ["projects", projectId];
  const query = useQuery({ queryKey, queryFn: () => base44.entities.Project.get(projectId) });
  const project = query.data;

  // Saves run one at a time, each with the whole latest list, so quick edits don't undo each other.
  const save = useMutation({
    scope: { id: `project-${projectId}` },
    mutationFn: (values) => base44.entities.Project.update(projectId, values),
    onError: () => {
      toast.error("Could not save that change.");
      queryClient.invalidateQueries({ queryKey });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["projects", "list"] });
      queryClient.invalidateQueries({ queryKey: ["projects", "client"] });
    },
  });
  const updateList = (field) => (change) => {
    const values = { [field]: change(queryClient.getQueryData(queryKey)[field] ?? []) };
    queryClient.setQueryData(queryKey, (current) => ({ ...current, ...values }));
    save.mutate(values);
  };
  const remove = useMutation({
    mutationFn: () => deleteProject(base44, project),
    onSuccess: async () => {
      await navigate({ to: "/admin/projects" });
      queryClient.removeQueries({ queryKey });
      queryClient.invalidateQueries();
    },
    onError: () => toast.error("Could not delete this project."),
  });

  return (
    <>
      <Link to="/admin/projects" className="mb-4 inline-block text-sm text-muted-foreground hover:text-primary">
        ← All projects
      </Link>
      <ListState query={query}>
        {project ? (
          <>
            <PageTitle title={project.name}>
              <Button variant="outline" onClick={() => setEditing(true)}>
                Edit
              </Button>
              <ConfirmDelete
                label={`Delete ${project.name}`}
                title={`Delete ${project.name}?`}
                description="This removes its tasks, notes and files. Invoices and contracts stay in the portal."
                onConfirm={() => remove.mutate()}
              />
            </PageTitle>
            <ProjectOverview project={project} />
            <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
              <ProjectTasks tasks={project.tasks ?? []} update={updateList("tasks")} />
              <ProjectFiles files={project.files ?? []} update={updateList("files")} />
            </div>
            <ProjectBilling project={project} />
            {editing ? (
              <ProjectForm
                project={project}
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