import { useId, type CSSProperties } from "react";

export const SKILLS = [
  { name: "Vocabulary", color: "#f5821f" },
  { name: "Grammar", color: "#ffbf5e" },
  { name: "Listening", color: "#ffe3ad" },
  { name: "Reading", color: "#8fe3da" },
  { name: "Writing", color: "#19b9ab" },
  { name: "Speaking", color: "#5b9be0" },
] as const;

// Each ray leaves the prism's right face and widens toward the right edge of the viewBox.
const START_X = 880;
const END_X = 1440;
const LABEL_X = 1408;

const BEAM_PATH = "M-253 640 760 440V453L-123 640Z";

const RAYS = SKILLS.map((skill, index) => {
  const startTop = 345 + index * 17;
  const endTop = 20 + index * 100;
  const startMid = startTop + 8.5;
  const endMid = endTop + 50;
  const slope = (endMid - startMid) / (END_X - START_X);

  return {
    ...skill,
    order: { "--ray": index } as CSSProperties,
    path: `M${START_X} ${startTop} ${END_X} ${endTop}V${endTop + 100}L${START_X} ${startTop + 17}Z`,
    labelY: (startMid + slope * (LABEL_X - START_X)).toFixed(1),
    angle: ((Math.atan(slope) * 180) / Math.PI).toFixed(1),
  };
});

type HeroPrismProps = {
  className?: string;
  onDark?: boolean;
};

export default function HeroPrism({ className = "hero-prism", onDark = false }: HeroPrismProps) {
  const lightId = useId();

  return (
    <svg
      className={className}
      viewBox="0 0 1440 640"
      preserveAspectRatio="xMaxYMid slice"
      role="img"
      aria-label="Satu cahaya masuk ke prisma dan terurai menjadi enam skill: Vocabulary, Grammar, Listening, Reading, Writing, dan Speaking"
    >
      <path className="hero-prism-beam" d={BEAM_PATH} fill={onDark ? "#dce7f3" : "#173454"} />
      <g className="hero-prism-rays">
        {RAYS.map((ray) => (
          <path key={ray.name} d={ray.path} fill={ray.color} style={ray.order} />
        ))}
      </g>
      <clipPath id={lightId}>
        <path d={BEAM_PATH} />
        {RAYS.map((ray) => (
          <path key={ray.name} d={ray.path} />
        ))}
      </clipPath>
      <g clipPath={`url(#${lightId})`}>
        <rect className="hero-prism-glint" width="110" height="640" fill="#fff" opacity="0" />
      </g>
      <g className="hero-prism-labels">
        {RAYS.map((ray) => (
          <text
            key={ray.name}
            style={ray.order}
            transform={`translate(${LABEL_X} ${ray.labelY}) rotate(${ray.angle})`}
            dy="9"
            textAnchor="end"
          >
            {ray.name}
          </text>
        ))}
      </g>
      <path d="M840 190 868 420 690 570Z" fill="#2b6aa3" />
      <path d="M840 190 1000 570 868 420Z" fill="#17b3a5" />
      <path d="M690 570 868 420 1000 570Z" fill={onDark ? "#0e2034" : "#173454"} />
    </svg>
  );
}
