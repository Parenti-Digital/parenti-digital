import { createServerFn } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { createProjectFromContract } from "@/lib/projects";
import { BRAND } from "@/lib/services-data";

const SITE_URL = "https://parentidigital.com";
const signingLink = (contract) => `${SITE_URL}/contract/${contract.sign_token}`;

const sendNotice = (admin, contract, to, variables) =>
  admin.integrations.Core.SendEmail({
    to,
    from_name: "Parenti Digital",
    template_name: "ContractNotice",
    category: "transactional",
    variables: {
      title: contract.title,
      number: contract.number,
      client_name: contract.client_name,
      contact_email: BRAND.email,
      ...variables,
    },
  });

export const sendContract = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(100) }))
  .handler(async ({ data, context }) => {
    if (context.user.role !== "admin") {
      setResponseStatus(403);
      throw new Error("Forbidden");
    }
    const base44 = context.getBase44();
    const contract = await base44.entities.Contract.get(data.id);
    if (contract.status === "signed") return { sent: false, message: "This contract is already signed." };

    const now = new Date().toISOString();
    const previous = {
      status: contract.status,
      owner_name: contract.owner_name ?? null,
      owner_signed_at: contract.owner_signed_at ?? null,
      sent_at: contract.sent_at ?? null,
    };
    // Open it for signing first, so the emailed link works as soon as it arrives.
    const opened = await base44.entities.Contract.updateMany(
      { id: contract.id, version: contract.version, status: { $ne: "signed" } },
      {
        $set: {
          status: "sent",
          owner_name: BRAND.owner,
          owner_signed_at: contract.owner_signed_at || now,
          sent_at: now,
        },
      },
    );
    if (opened.updated !== 1) {
      return { sent: false, message: "This contract just changed. Refresh and try again." };
    }

    let failure = null;
    try {
      const result = await sendNotice(base44.asServiceRole, contract, contract.client_email, {
        subject_line: `Contract ${contract.number} from Parenti Digital is ready to sign`,
        headline: `Your contract is ready, ${contract.client_name}.`,
        subheadline: "Read it online, then sign by typing your name. No account needed.",
        action_link: signingLink(contract),
        action_label: "Review and sign",
      });
      if (result?.success === false) failure = result.message || "The email could not be delivered.";
    } catch (error) {
      console.error("Contract email failed", error);
      failure = "The email could not be delivered.";
    }
    if (failure) {
      await base44.entities.Contract.updateMany(
        { id: contract.id, version: contract.version, status: "sent" },
        { $set: previous },
      );
      return { sent: false, message: failure };
    }
    return { sent: true };
  });

// Public on purpose: clients sign without an account. The random token identifies the contract.
const findByToken = async (admin, token) =>
  (await admin.entities.Contract.filter({ sign_token: token }, { limit: 1 })).items[0];

export const getContract = createServerFn({ method: "GET" })
  .validator(z.object({ token: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const contract = await findByToken(context.getBase44().asServiceRole, data.token);
    if (!contract) return null;
    if (contract.status === "draft") return { status: "draft" };
    return {
      status: contract.status,
      version: contract.version,
      number: contract.number,
      title: contract.title,
      client_name: contract.client_name,
      client_email: contract.client_email,
      organization: contract.organization || "",
      issue_date: contract.issue_date,
      sections: contract.sections,
      owner_name: contract.owner_name ?? null,
      owner_signed_at: contract.owner_signed_at ?? null,
      signed_name: contract.signed_name ?? null,
      signed_at: contract.signed_at ?? null,
    };
  });

export const signContract = createServerFn({ method: "POST" })
  .validator(
    z.object({
      token: z.string().uuid(),
      version: z.string().uuid(),
      name: z.string().trim().min(2).max(150),
      agreed: z.literal(true),
    }),
  )
  .handler(async ({ data, context }) => {
    const admin = context.getBase44().asServiceRole;
    const contract = await findByToken(admin, data.token);
    if (!contract) return { signed: false };
    // Only the exact terms the client was shown can be signed, and only once.
    const result = await admin.entities.Contract.updateMany(
      { id: contract.id, status: "sent", version: data.version },
      { $set: { status: "signed", signed_name: data.name, signed_at: new Date().toISOString() } },
    );
    if (result.updated !== 1) return { signed: false };

    // The signature is already saved. If this fails, the portal still offers "Create project".
    await createProjectFromContract(admin, contract).catch((error) =>
      console.error("Project not created for signed contract", error),
    );

    const notices = await Promise.allSettled([
      sendNotice(admin, contract, contract.client_email, {
        subject_line: `Signed: contract ${contract.number} with Parenti Digital`,
        headline: `Thank you, ${contract.client_name}.`,
        subheadline: "Your contract is signed. Open it any time to download your copy.",
        action_link: signingLink(contract),
        action_label: "View signed contract",
      }),
      sendNotice(admin, contract, BRAND.email, {
        subject_line: `${contract.client_name} signed contract ${contract.number}`,
        headline: "A contract was signed.",
        subheadline: `${contract.client_name} signed it online.`,
        action_link: `${SITE_URL}/admin/contracts`,
        action_label: "Review in owner portal",
      }),
    ]);
    // The signature is already saved, so a failed email must not undo it.
    for (const notice of notices) {
      if (notice.status === "rejected") console.error("Contract notice failed", notice.reason);
      else if (notice.value?.success === false) console.error("Contract notice not sent", notice.value.message);
    }
    return { signed: true };
  });