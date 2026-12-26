import { ArrowUpRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { BRAND } from "@/lib/services-data";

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
            On the production side, he spent four years as a church media manager, designing,
            building, and maintaining systems for sound, video, multi-screen presentation, and
            livestreaming. He works with digital and analog consoles, DSP processors, IP cameras,
            ProPresenter, and OBS Studio. He has also supported livestreams across 30 simultaneous
            competition rooms at Church of the Nazarene Bible Quizzing events, managing virtual
            machine clusters and developing automation to recover streams when they fail.
          </p>
          <p>
            On the software side, he builds full-stack websites and applications with React,
            JavaScript, PHP, and MySQL, from online ordering platforms to custom databases, and
            manages the hosting, domains, and deployment behind them. His hands-on engineering
            extends to electrical work too: reading schematics and building, routing, and
            troubleshooting wire harnesses.
          </p>
          <p>
            He is also a musician who plays bass, guitar, and keyboard, so he knows a sound system
            from the stage as well as the mixing console. His background in leadership and coaching
            shapes how he trains teams: clearly, patiently, and with the people using the system in
            mind.
          </p>
        </div>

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