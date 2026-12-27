import { createFileRoute } from "@tanstack/react-router";
import { ForgotPasswordPage } from "@/components/auth/ForgotPasswordPage";
import { noIndex } from "@/lib/seo";

export const Route = createFileRoute("/forgot-password")({
  ssr: false,
  head: () => ({ meta: [noIndex] }),
  component: ForgotPasswordPage,
});