import { Link } from "@tanstack/react-router";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { BRAND } from "@/lib/services-data";

const secondaryClass =
  "inline-flex min-h-[48px] items-center justify-center gap-2 border border-border px-5 font-mono text-[13px] uppercase tracking-[0.18em] text-foreground transition-colors hover:border-primary/60 hover:text-primary";

export default function NoResults({ query, onClear }) {
  return (
    <section className="my-16 border border-border bg-card/40 px-6 py-12 text-center sm:px-10">
      <p className="mono-label break-words">No results for “{query}”</p>
      <h2 className="mt-4 font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
        Don’t see what you need? Ask me.
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
        It may still be something I can help with. Tell me what you are trying to do and I will
        point you in the right direction.
      </p>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
        <Link
          to="/contact"
          className="inline-flex min-h-[48px] items-center justify-center gap-3 bg-primary px-6 font-mono text-[13px] font-bold uppercase tracking-[0.18em] text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Contact me
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <a href={BRAND.phoneHref} className={secondaryClass}>
          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
          {BRAND.phone}
        </a>
        <a href={BRAND.emailHref} className={secondaryClass}>
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          Email
        </a>
      </div>
      <button
        type="button"
        onClick={onClear}
        className="mt-5 min-h-[44px] px-3 text-[15px] text-muted-foreground underline underline-offset-4 transition-colors hover:text-primary"
      >
        Clear search
      </button>
    </section>
  );
}