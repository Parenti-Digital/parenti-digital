import { Quote } from "lucide-react";

// Sample copy for design review only. Replace with real testimonials before publishing.
const testimonials = [
  {
    name: "Client Name 1",
    role: "Title, Company",
    quote:
      "Our website, sound, and livestream finally work together. One call and it gets handled.",
  },
  {
    name: "Client Name 2",
    role: "Title, Company",
    quote:
      "The scope and the cost were clear from the start, and the finished site was exactly what we asked for.",
  },
  {
    name: "Client Name 3",
    role: "Title, Company",
    quote: "Our livestream went from a weekly headache to something we never think about.",
  },
  {
    name: "Client Name 4",
    role: "Title, Company",
    quote:
      "The training made all the difference. Our volunteers can run the whole system with confidence.",
  },
  {
    name: "Client Name 5",
    role: "Title, Company",
    quote: "Fast, honest, and easy to work with.",
  },
  {
    name: "Client Name 6",
    role: "Title, Company",
    quote:
      "The room has never sounded better. Every problem was explained in plain language and then fixed.",
  },
];

export default function Testimonials() {
  return (
    <section className="border-t border-border py-14 lg:py-20">
      <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
        What people say about working with Michael.
      </h2>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {testimonials.map((item) => (
          <figure key={item.name} className="flex flex-col border border-border bg-card/40 p-6">
            <Quote className="h-5 w-5 text-primary" aria-hidden="true" />
            <blockquote className="mt-4 flex-1 text-base leading-relaxed text-foreground">
              “{item.quote}”
            </blockquote>
            <figcaption className="mt-6 border-t border-border pt-4">
              <span className="block font-display text-base font-bold">{item.name}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{item.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}