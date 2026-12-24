import { SKILLS } from "@/components/landing/HeroPrism";

export type SkillKey = "vocabulary" | "grammar" | "listening" | "reading" | "writing" | "speaking";
export type SkillScores = Record<SkillKey, number>;

/** The six skills in prism order, with the colours used on the landing page. */
export function getSkillResults(scores: SkillScores) {
  return SKILLS.map(({ name, color }) => {
    const key = name.toLowerCase() as SkillKey;
    return { key, name, color, score: Math.round(scores[key] ?? 0) };
  });
}
