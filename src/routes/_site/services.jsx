import { createFileRoute, Link } from "@tanstack/react-router";
import PageHeader from "@/components/site/PageHeader";
import ServicesSearch from "@/components/services/ServicesSearch";
import CtaBand from "@/components/site/CtaBand";
import { breadcrumbSchema, pageHead, servicesSchema } from "@/lib/seo";
import { serviceGroups } from "@/lib/services-data";

export const Route = createFileRoute("/_site/services")({
  head: () =>
    pageHead({
      title: "Services & Pricing: Web, Livestream, Audio | Parenti Digital",
      description:
        "Fixed-price websites, domains, email, and maintenance, plus quoted livestream systems, sound system design and tuning, team training, and video production.",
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
        <div className="mt-10 flex flex-wrap gap-2">
          {serviceGroups.map((group) => (
            <Link
              key={group.id}
              to="/services"
              hash={group.id}
              className="inline-flex min-h-[38px] items-center border border-border px-3 font-mono text-[12px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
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