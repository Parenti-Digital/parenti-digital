import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import ListState from "@/components/admin/ListState";
import LoadMore from "@/components/admin/LoadMore";
import PageTitle from "@/components/admin/PageTitle";
import ProjectForm from "@/components/admin/ProjectForm";
import ProjectList from "@/components/admin/ProjectList";
import { useEntityPages } from "@/hooks/use-entity-pages";
import { openStatuses } from "@/lib/projects";

export const Route = createFileRoute("/_authed/admin/projects/")({
  head: () => ({ meta: [{ title: "Projects — Parenti Digital" }] }),
  component: ProjectsPage,
});

const filters = {
  open: { label: "Open", query: { status: { $in: openStatuses } } },
  completed: { label: "Completed", query: { status: "completed" } },
  all: { label: "All", query: {} },
};

function ProjectsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("open");
  const [adding, setAdding] = useState(false);
  const { query, items } = useEntityPages(["projects", "list", filter], (page) =>
    base44.entities.Project.filter(filters[filter].query, { sort: "-created_date", ...page }),
  );

  return (
    <>
      <PageTitle title="Projects">
        <Button className="font-bold" onClick={() => setAdding(true)}>
          New project
        </Button>
      </PageTitle>
      <div className="mb-6 flex gap-2">
        {Object.entries(filters).map(([value, { label }]) => (
          <Button
            key={value}
            size="sm"
            variant={filter === value ? "secondary" : "ghost"}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </Button>
        ))}
      </div>
      <ListState
        query={query}
        empty={
          items.length === 0
            ? "No projects here. One is added automatically when a client signs a contract."
            : null
        }
      >
        <ProjectList projects={items} />
        <LoadMore query={query} />
      </ListState>
      {adding ? (
        <ProjectForm
          project={{}}
          onClose={() => setAdding(false)}
          onSaved={() => {
            queryClient.invalidateQueries();
            setAdding(false);
          }}
        />
      ) : null}
    </>
  );
}