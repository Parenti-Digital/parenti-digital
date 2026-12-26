import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { BRAND } from "@/lib/services-data";

const highlights = [
  {
    label: "Live production",
    text: "Media Manager at Lombard Church of the Nazarene from 2021 to 2025, building and running its sound, video, and livestream systems.",
  },
  {
    label: "Streaming at scale",
    text: "Supported livestreams across 30 simultaneous competition rooms for Church of the Nazarene Bible Quizzing events.",
  },
  {
    label: "Web & software",
    text: "Projects include the Quizstuff equipment ordering site, the Multiply Collective website, and web infrastructure for the Chicago Central District.",
  },
  {
    label: "Education",
    text: "B.A. in Leadership & Ethics, Nazarene Bible College.",
  },
];

export default function OwnerBio() {
  return (
    <section className="grid gap-10 border-t border-border py-14 lg:grid-cols-[0.75fr_1.25fr] lg:items-start lg:gap-16 lg:py-20">
      <div className="relative aspect-square overflow-hidden border border-border">
        <Image
          src="https://base44.app/api/apps/6b024dc75191b06f08c1b92c/files/mp/public/6b024dc75191b06f08c1b92c/0e0f403e78433d43db2bdb705764d5c5_michael-parenti.png"
          alt="Portrait of Michael Parenti, owner and CEO of Parenti Digital"
          className="absolute inset-0 h-full w-full object-cover"
          fittingType="fill"
        />
      </div>

      <div>
        <p className="font-mono text-[12px] uppercase tracking-[0.3em] text-primary">
          Owner &amp; CEO
        </p>
        <h2 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">
          {BRAND.owner}
        </h2>
        <div className="mt-6 space-y-5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">
          <p>
            Michael is an audio, systems, and software engineer. His work spans live sound,
            audio and video integration, livestreaming, web development, and the Linux servers
            and networks that keep it all running.
          </p>
          <p>
            He is also a musician who plays bass, guitar, and keyboard, so he knows a sound system
            from the stage as well as the mixing console. His background in leadership and coaching
            shapes how he trains teams: clearly, patiently, and with the people using the system in
            mind.
          </p>
        </div>

        <dl className="mt-8 grid gap-x-8 gap-y-6 border-t border-border pt-8 sm:grid-cols-2">
          {highlights.map((item) => (
            <div key={item.label}>
              <dt className="font-mono text-[12px] uppercase tracking-[0.2em] text-foreground">
                {item.label}
              </dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
                {item.text}
              </dd>
            </div>
          ))}
        </dl>

        <a
          href="https://www.linkedin.com/in/msparenti"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex min-h-[48px] items-center justify-center gap-2 border border-border px-6 font-mono text-[12px] font-bold uppercase tracking-[0.22em] text-foreground transition-colors hover:border-primary/60 hover:text-primary"
        >
          Connect on LinkedIn
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}