import { Quote } from "lucide-react";

const testimonials = [
  {
    name: "Barry Nicholson",
    role: "Founder, NICENG Labs",
    quote:
      "I look forward to working with Michael every time we have an event. He's fun, capable, and is more skilled every day. I also love how he is extremely focused on getting done even when there are roadblocks and difficulties in the way.",
  },
  {
    name: "Nathaniel Campbell",
    role: "Freelance Web Developer & UX Agent, Flinn Scientific",
    quote:
      "Michael is a brilliantly effective problem solver. Not limited to any particular code discipline, Michael continuously immerses himself in unfamiliar territory. Every time I ask how he's doing, he tells me about some new project he's taken on. Michael is a joy to work with and would make a reliable addition to any team tackling difficult puzzles.",
  },
];

export default function Testimonials() {
  return (
    <section className="border-t border-border py-14 lg:py-20">
      <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
        What people say about working with Michael.
      </h2>
      <div className="mt-10 grid gap-px bg-border lg:grid-cols-2">
        {testimonials.map((item) => (
          <figure key={item.name} className="flex flex-col bg-background p-6 lg:p-8">
            <Quote className="h-6 w-6 text-primary" aria-hidden="true" />
            <blockquote className="mt-5 flex-1 text-base leading-relaxed text-foreground sm:text-lg">
              “{item.quote}”
            </blockquote>
            <figcaption className="mt-8 border-t border-border pt-5">
              <span className="block font-display text-lg font-bold">{item.name}</span>
              <span className="mt-1 block text-[15px] text-muted-foreground">{item.role}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}