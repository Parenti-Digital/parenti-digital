import { createFileRoute } from "@tanstack/react-router";
import { RegisterPage } from "@/components/auth/RegisterPage";
import { noIndex } from "@/lib/seo";

export const Route = createFileRoute("/register")({
  ssr: false,
  head: () => ({ meta: [noIndex] }),
  component: RegisterPage,
});