import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import Field, { inputClass } from "@/components/admin/Field";

export default function InviteUserForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const invite = useMutation({
    mutationFn: () => base44.users.inviteUser(email.trim(), role),
    onSuccess: () => {
      toast.success(`Invitation sent to ${email.trim()}`);
      setEmail("");
      setRole("user");
    },
    onError: (error) => toast.error(error.message || "Could not send the invitation."),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        invite.mutate();
      }}
      className="grid gap-4 border border-border bg-card/40 p-5 sm:grid-cols-[1fr_200px_auto] sm:items-end"
    >
      <Field label="Email address">
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
        />
      </Field>
      <Field label="Access">
        <select
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className={inputClass}
        >
          <option value="user">User (no portal)</option>
          <option value="admin">Admin (full access)</option>
        </select>
      </Field>
      <Button type="submit" disabled={invite.isPending} className="h-[42px] font-bold">
        {invite.isPending ? "Sending..." : "Send invite"}
      </Button>
    </form>
  );
}