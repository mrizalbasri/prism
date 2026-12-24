import type { CSSProperties } from "react";
import { getSkillResults, type SkillScores } from "./skills";
import "./score-prism.css";

// Same prism as the landing page. Here a ray reaches the right edge only at a score of 100.
const START_X = 880;
const END_X = 1440;

function getRay(index: number, score: number) {
  const reach = Math.min(100, Math.max(0, score)) / 100;
  const startTop = 345 + index * 17;
  const endTop = 20 + index * 100;
  const x = START_X + (END_X - START_X) * reach;
  const top = startTop + (endTop - startTop) * reach;
  const bottom = startTop + 17 + (endTop + 100 - startTop - 17) * reach;
  return `M${START_X} ${startTop}L${x} ${top}V${bottom}L${START_X} ${startTop + 17}Z`;
}

export default function ScorePrism({ scores }: { scores: SkillScores }) {
  const skills = getSkillResults(scores);

  return (
    <div className="score-prism">
      <svg viewBox="660 0 780 640" aria-hidden="true">
        {/* Steeper than on the landing page, so the beam passes below the text beside it. */}
        <path d="M-240 940 760 440V453L-214 940Z" fill="#2c4a6e" />
        {skills.map((skill, index) => (
          <g key={skill.key} stroke="#173454" strokeWidth="4">
            <path d={getRay(index, 100)} fill="#26476b" />
            <path
              className="score-prism-ray"
              d={getRay(index, skill.score)}
              fill={skill.color}
              style={{ "--ray": index } as CSSProperties}
            />
          </g>
        ))}
        <path d="M840 190 868 420 690 570Z" fill="#2b6aa3" />
        <path d="M840 190 1000 570 868 420Z" fill="#17b3a5" />
        <path d="M690 570 868 420 1000 570Z" fill="#0e2034" />
      </svg>
      <dl>
        {skills.map((skill) => (
          <div key={skill.key}>
            <dt>{skill.name}</dt>
            <dd>{skill.score}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
