import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/auth/ResetPasswordPage";
import { noIndex } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [noIndex] }),
  component: ResetPasswordPage,
});