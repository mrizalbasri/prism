import { QuestionDifficulty, type SectionType } from "@prisma/client";
import type { QuestionData } from "../questions";

/** [question, correct answer, three wrong answers, explanation in Indonesian] */
export type BankItem = [string, string, [string, string, string], string];

const LEVEL = {
  [QuestionDifficulty.EASY]: "A2",
  [QuestionDifficulty.MEDIUM]: "B1-B2",
  [QuestionDifficulty.HARD]: "C1",
};
// Every position equally often, without a pattern that a student could notice.
const POSITIONS = [2, 0, 3, 1, 1, 3, 0, 2, 0, 2, 1, 3, 3, 1, 2, 0];

/** Turns a bank item into a question. `index` decides the position of the correct answer. */
export function buildQuestion(
  sectionType: SectionType,
  difficulty: QuestionDifficulty,
  skill: string,
  [questionText, correctAnswer, wrong, explanation]: BankItem,
  index: number,
): QuestionData {
  const options: string[] = [...wrong];
  options.splice(POSITIONS[index % POSITIONS.length], 0, correctAnswer);
  return {
    sectionType,
    difficulty,
    questionText,
    options,
    correctAnswer,
    explanation,
    metadata: { skill, level: LEVEL[difficulty] },
  };
}
