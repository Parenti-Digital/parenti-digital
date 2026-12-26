import { Quote } from "lucide-react";

const testimonials = [
  {
    name: "Barry Nicholson",
    role: "Founder, NICENG Labs",
    quote:
      "I look forward to working with Michael every time we have an event. He's fun, capable, and is more skilled every day.",
  },
  {
    name: "Nathaniel Campbell",
    role: "Freelance Web Developer & UX Agent, Flinn Scientific",
    quote:
      "Michael is a brilliantly effective problem solver. […] Michael is a joy to work with and would make a reliable addition to any team tackling difficult puzzles.",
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