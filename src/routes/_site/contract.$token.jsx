import { createFileRoute, notFound, useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import ContractTerms from "@/components/contract/ContractTerms";
import Signatures from "@/components/contract/Signatures";
import SignForm from "@/components/contract/SignForm";
import { getContract } from "@/lib/contract-fns";
import { downloadContract } from "@/lib/contract-pdf";
import { BRAND } from "@/lib/services-data";

const isToken = (value) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);

export const Route = createFileRoute("/_site/contract/$token")({
  loader: async ({ params }) => {
    const contract = isToken(params.token)
      ? await getContract({ data: { token: params.token } })
      : null;
    if (!contract) throw notFound();
    return contract;
  },
  headers: () => ({ "cache-control": "private, no-store" }),
  head: () => ({
    meta: [{ title: "Contract — Parenti Digital" }, { name: "robots", content: "noindex" }],
  }),
  component: ContractPage,
});

function ContractPage() {
  const contract = Route.useLoaderData();
  const { token } = Route.useParams();
  const router = useRouter();

  return (
    <section className="mx-auto max-w-3xl px-5 py-14 lg:py-20">
      {contract.status === "draft" ? (
        <>
          <h1 className="font-display text-3xl font-extrabold">This contract is being updated</h1>
          <p className="mt-4 text-base text-muted-foreground">
            You'll get a new email when it's ready to sign.
          </p>
        </>
      ) : (
        <>
          <ContractTerms contract={contract} />
          <Signatures contract={contract} />
          {contract.status === "signed" ? (
            <div role="status" className="mt-10 border border-border bg-card p-6">
              <p className="font-semibold">This contract is signed. Thank you.</p>
              <Button className="mt-4 font-bold" onClick={() => downloadContract(contract)}>
                Download signed copy
              </Button>
            </div>
          ) : (
            <SignForm
              token={token}
              version={contract.version}
              hasFullTerms={contract.sections.some((section) => section.detail)}
              onDone={() => router.invalidate()}
            />
          )}
        </>
      )}
      <p className="mt-8 text-sm text-muted-foreground">
        Questions about this contract? Write to{" "}
        <a href={BRAND.emailHref} className="text-primary underline-offset-4 hover:underline">
          {BRAND.email}
        </a>
        .
      </p>
    </section>
  );
}