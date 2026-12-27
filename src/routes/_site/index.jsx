import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import ServiceMatrix from "@/components/home/ServiceMatrix";
import CapabilityBands from "@/components/home/CapabilityBands";
import CtaBand from "@/components/site/CtaBand";
import { pageHead, websiteSchema } from "@/lib/seo";

export const Route = createFileRoute("/_site/")({
  head: () =>
    pageHead({
      title: "Web Design, Livestreaming & Audio Services | Parenti Digital",
      description:
        "Custom websites from $1,000, livestream and broadcast systems, audio engineering, sound system tuning, and training for churches, nonprofits, and businesses.",
      path: "/",
      schema: [websiteSchema],
    }),
  component: HomePage,
});

function HomePage() {
  return (
    <>
      <Hero />
      <ServiceMatrix />
      <CapabilityBands />
      <CtaBand />
    </>
  );
}