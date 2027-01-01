const lines = [
  {
    text: "PARENTI",
    y: 112,
    fontSize: 150,
    gradient: "wordmark-light",
    from: "hsl(var(--foreground))",
    to: "hsl(var(--muted-foreground))",
    edge: "hsl(var(--chart-5))",
  },
  {
    text: "DIGITAL",
    y: 250,
    fontSize: 164,
    gradient: "wordmark-red",
    from: "hsl(var(--primary))",
    to: "hsl(var(--destructive))",
    edge: "color-mix(in srgb, hsl(var(--destructive)) 50%, hsl(var(--background)))",
  },
];

// Stacked copies, furthest first, that form the solid 3D edge behind each word.
const edgeOffsets = [6, 5, 4, 3, 2, 1];

export default function HeroWordmark() {
  return (
    <svg
      viewBox="0 0 606 260"
      aria-hidden="true"
      className="block w-full max-w-2xl select-none overflow-visible font-display font-black"
    >
      <defs>
        {lines.map((line) => (
          <linearGradient key={line.gradient} id={line.gradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="35%" style={{ stopColor: line.from }} />
            <stop offset="100%" style={{ stopColor: line.to }} />
          </linearGradient>
        ))}
        <filter id="wordmark-shadow" x="-10%" y="-20%" width="120%" height="150%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {lines.map(({ text, y, fontSize, gradient, edge }) => {
        const shared = { fontSize, textLength: 600, lengthAdjust: "spacingAndGlyphs" };
        return (
          <g key={text}>
            <text
              {...shared}
              x={8}
              y={y + 12}
              filter="url(#wordmark-shadow)"
              className="fill-background"
            >
              {text}
            </text>
            {edgeOffsets.map((offset) => (
              <text key={offset} {...shared} x={offset} y={y + offset} style={{ fill: edge }}>
                {text}
              </text>
            ))}
            <text {...shared} x={0} y={y} fill={`url(#${gradient})`}>
              {text}
            </text>
          </g>
        );
      })}
    </svg>
  );
}