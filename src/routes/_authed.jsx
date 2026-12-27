import { createFileRoute } from "@tanstack/react-router";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import { noIndex } from "@/lib/seo";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  head: () => ({ meta: [noIndex] }),
  errorComponent: AuthGateError,
});