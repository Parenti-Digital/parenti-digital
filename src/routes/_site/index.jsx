import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import ServiceMatrix from "@/components/home/ServiceMatrix";
import CapabilityBands from "@/components/home/CapabilityBands";
import CtaBand from "@/components/site/CtaBand";
import { pageHead, websiteSchema } from "@/lib/seo";

export const Route = createFileRoute("/_site/")({
  head: () =>
    pageHead({
      title: "Parenti Digital | Media Company, Web & Digital Solutions",
      description:
        "Parenti Digital is Michael Parenti's media company: digital solutions, web design, livestreaming, and audio for churches, nonprofits, and businesses.",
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