import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth/LoginPage";
import { noIndex } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({ meta: [noIndex] }),
  component: LoginPage,
});