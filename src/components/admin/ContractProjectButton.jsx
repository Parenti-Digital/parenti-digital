import { Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { createProjectFromContract } from "@/lib/projects";

export default function ContractProjectButton({ contract, onChanged }) {
  const create = useMutation({
    mutationFn: () => createProjectFromContract(base44, contract),
    onSuccess: () => {
      toast.success("Project created");
      onChanged();
    },
    onError: () => toast.error("Could not create the project."),
  });

  if (contract.project_id) {
    return (
      <Button asChild size="sm" className="font-bold">
        <Link to="/admin/projects/$projectId" params={{ projectId: contract.project_id }}>
          Open project
        </Link>
      </Button>
    );
  }
  return (
    <Button size="sm" className="font-bold" disabled={create.isPending} onClick={() => create.mutate()}>
      {create.isPending ? "Creating..." : "Create project"}
    </Button>
  );
}