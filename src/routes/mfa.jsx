import { createFileRoute } from "@tanstack/react-router";
import { MfaPage } from "@/components/auth/MfaPage";
import { noIndex } from "@/lib/seo";

export const Route = createFileRoute("/mfa")({
  ssr: false,
  head: () => ({ meta: [noIndex] }),
  component: MfaPage,
});