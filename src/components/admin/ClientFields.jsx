import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import Field, { inputClass } from "@/components/admin/Field";
import { fromClient } from "@/lib/clients";

const blank = { client_id: null, client_name: "", client_email: "", organization: "" };

// Pick a saved client, or type a new one that is added when the form is saved.
export default function ClientFields({ form, setForm }) {
  const { data: clients = [] } = useQuery({
    queryKey: ["clients", "options"],
    queryFn: async () => (await base44.entities.Client.list({ sort: "name", limit: 200 })).items,
  });
  const patch = (values) => setForm((prev) => ({ ...prev, ...values }));

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Client" className="sm:col-span-2">
        <select
          value={form.client_id || ""}
          onChange={(event) => {
            const client = clients.find((item) => item.id === event.target.value);
            patch(client ? fromClient(client) : blank);
          }}
          className={inputClass}
        >
          <option value="">New client</option>
          {clients.map((client) => (
            <option key={client.id} value={client.id}>
              {client.organization ? `${client.organization} (${client.name})` : client.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Client name">
        <input required value={form.client_name} onChange={(event) => patch({ client_name: event.target.value })} className={inputClass} />
      </Field>
      <Field label="Client email">
        <input
          type="email"
          required
          value={form.client_email}
          // A different email means a different client.
          onChange={(event) => patch({ client_email: event.target.value, client_id: null })}
          className={inputClass}
        />
      </Field>
      <Field label="Organization (optional)" className="sm:col-span-2">
        <input value={form.organization} onChange={(event) => patch({ organization: event.target.value })} className={inputClass} />
      </Field>
    </div>
  );
}