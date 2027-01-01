import { createFileRoute, Link } from "@tanstack/react-router";
import PageHeader from "@/components/site/PageHeader";
import ServicesSearch from "@/components/services/ServicesSearch";
import CtaBand from "@/components/site/CtaBand";
import { breadcrumbSchema, pageHead, servicesSchema } from "@/lib/seo";
import { serviceGroups } from "@/lib/services-data";

export const Route = createFileRoute("/_site/services")({
  head: () =>
    pageHead({
      title: "Digital Solutions & Media Services | Parenti Digital",
      description:
        "Digital solutions and media services with clear pricing: websites, domains, email, and maintenance, plus livestream systems, audio, training, and video.",
      path: "/services",
      schema: [breadcrumbSchema("Services", "/services"), ...servicesSchema],
    }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <>
      <PageHeader
        index="Services"
        kicker="Full catalog"
        title="Everything that carries your message."
        description="Nine service lines that cover the whole chain: the site people find, the email that reaches them, the room they sit in, the stream they watch from home, and the team that keeps it running."
      >
        <div className="mt-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {serviceGroups.map((group) => (
            <Link
              key={group.id}
              to="/services"
              hash={group.id}
              className="flex min-h-[44px] items-center border border-border px-3 py-2 font-mono text-[12px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
            >
              {group.number} · {group.title}
            </Link>
          ))}
        </div>
      </PageHeader>

      <ServicesSearch groups={serviceGroups} />

      <CtaBand
        title="Not sure which line you need?"
        description="Describe the situation in plain language. You will get an honest read on what to fix first, and whether it is a fixed-price job or a quoted one."
      />
    </>
  );
}