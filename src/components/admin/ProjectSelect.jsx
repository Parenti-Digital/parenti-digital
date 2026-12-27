import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import Field, { inputClass } from "@/components/admin/Field";

export default function ProjectSelect({ value, onChange }) {
  const { data: projects = [] } = useQuery({
    queryKey: ["projects", "options"],
    queryFn: async () =>
      (await base44.entities.Project.list({ sort: "-created_date", limit: 200 })).items,
  });
  return (
    <Field label="Project (optional)">
      <select value={value || ""} onChange={(event) => onChange(event.target.value || null)} className={inputClass}>
        <option value="">No project</option>
        {projects.map((project) => (
          <option key={project.id} value={project.id}>
            {project.name}
          </option>
        ))}
      </select>
    </Field>
  );
}