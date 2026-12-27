import { today } from "@/lib/billing";
import { clientDetails } from "@/lib/clients";

export const projectStatuses = {
  planned: { label: "Planned", className: "border-blue-400/50 text-blue-300" },
  active: { label: "Active", className: "border-yellow-400/50 text-yellow-400" },
  on_hold: { label: "On hold", className: "border-purple-500/50 text-purple-300" },
  completed: { label: "Completed", className: "border-green-500/50 text-green-400" },
  cancelled: { label: "Cancelled", className: "border-border text-muted-foreground" },
};

export const openStatuses = ["planned", "active", "on_hold"];

export async function deleteProject(client, project) {
  await client.entities.Project.delete(project.id);
  const cleared = [{ project_id: project.id }, { $set: { project_id: null } }];
  await client.entities.Contract.updateMany(...cleared);
  await client.entities.BillingDocument.updateMany(...cleared);
}

// Runs in the portal and when a client signs. Safe to repeat: a contract only ever gets one project.
export async function createProjectFromContract(client, contract) {
  const existing = await client.entities.Project.filter({ contract_id: contract.id }, { limit: 1 });
  const project =
    existing.items[0] ??
    (await client.entities.Project.create({
      ...clientDetails(contract),
      name: `${contract.organization || contract.client_name}: ${contract.title}`,
      status: "active",
      start_date: today(),
      value: contract.amount ?? 0,
      description: contract.sections[0]?.body ?? "",
      tasks: [],
      files: [],
      contract_id: contract.id,
      quote_id: contract.quote_id ?? null,
    }));
  await client.entities.Contract.update(contract.id, { project_id: project.id });
  return project;
}