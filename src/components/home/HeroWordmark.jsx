const WHITE = "hsl(var(--foreground))";
const BLACK = "hsl(var(--background))";
const RED = "hsl(var(--primary))";

const mix = (color, percent, other) => `color-mix(in srgb, ${color} ${percent}%, ${other})`;

// Each metal runs top to bottom: bright sky, darkening to a hard horizon line, then reflected light.
const lines = [
  {
    text: "PARENTI",
    y: 112,
    top: 3,
    fontSize: 150,
    id: "wordmark-steel",
    metal: [
      ["0%", WHITE],
      ["22%", mix(WHITE, 78, BLACK)],
      ["48%", mix(WHITE, 42, BLACK)],
      ["52%", WHITE],
      ["68%", mix(WHITE, 82, BLACK)],
      ["100%", mix(WHITE, 46, BLACK)],
    ],
    rim: WHITE,
    edge: mix(WHITE, 24, BLACK),
  },
  {
    text: "DIGITAL",
    y: 250,
    top: 131,
    fontSize: 164,
    id: "wordmark-red",
    metal: [
      ["0%", mix(RED, 55, WHITE)],
      ["22%", RED],
      ["48%", mix(RED, 52, BLACK)],
      ["52%", mix(RED, 62, WHITE)],
      ["68%", RED],
      ["100%", mix(RED, 50, BLACK)],
    ],
    rim: mix(RED, 45, WHITE),
    edge: mix(RED, 28, BLACK),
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
        {lines.map(({ id, top, y, metal, rim }) => (
          <g key={id}>
            <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={top} x2="0" y2={y}>
              {metal.map(([offset, color]) => (
                <stop key={offset} offset={offset} style={{ stopColor: color }} />
              ))}
            </linearGradient>
            <linearGradient
              id={`${id}-rim`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1={top}
              x2="0"
              y2={y}
            >
              <stop offset="0%" style={{ stopColor: rim }} />
              <stop offset="100%" style={{ stopColor: rim, stopOpacity: 0.25 }} />
            </linearGradient>
          </g>
        ))}
        <linearGradient
          id="wordmark-glint"
          gradientUnits="userSpaceOnUse"
          x1="150"
          y1="0"
          x2="450"
          y2="170"
        >
          <stop offset="30%" style={{ stopColor: WHITE, stopOpacity: 0 }} />
          <stop offset="44%" style={{ stopColor: WHITE, stopOpacity: 0.6 }} />
          <stop offset="50%" style={{ stopColor: WHITE, stopOpacity: 0 }} />
          <stop offset="54%" style={{ stopColor: WHITE, stopOpacity: 0.35 }} />
          <stop offset="60%" style={{ stopColor: WHITE, stopOpacity: 0 }} />
        </linearGradient>
        <filter id="wordmark-shadow" x="-10%" y="-20%" width="120%" height="150%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {lines.map(({ text, y, fontSize, id, edge }) => {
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
            {/* Behind the face, so the font's overlapping inner outlines stay hidden. */}
            <text
              {...shared}
              x={0}
              y={y}
              fill="none"
              stroke={`url(#${id}-rim)`}
              strokeWidth="2"
            >
              {text}
            </text>
            <text {...shared} x={0} y={y} fill={`url(#${id})`}>
              {text}
            </text>
            <text {...shared} x={0} y={y} fill="url(#wordmark-glint)">
              {text}
            </text>
          </g>
        );
      })}
    </svg>
  );
}