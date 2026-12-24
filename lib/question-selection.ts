import { QuestionDifficulty, SectionType } from "@prisma/client";
import { attachPassages, groupByPassage } from "./reading-passage";

const LEVELS = [QuestionDifficulty.MEDIUM, QuestionDifficulty.EASY, QuestionDifficulty.HARD];

type Selectable = { difficulty: QuestionDifficulty };

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Picks random groups until at least `count` questions are selected, with an equal share of easy,
 * medium and hard questions. The questions differ per student, but the mix of difficulties does
 * not: it depends only on the question bank. A level that runs out is filled from the others.
 *
 * Questions that must stay together, such as those about one recording, form one group.
 */
export function selectBalancedGroups<T extends Selectable>(groups: T[][], count: number): T[] {
  const target = count / LEVELS.length;
  const have = LEVELS.map(() => 0);
  const selected: T[] = [];

  const remaining = shuffle(groups).map((group) => ({
    group,
    mix: LEVELS.map((level) => group.filter((q) => q.difficulty === level).length),
  }));
  // Shuffled within each mix, but always the same order between mixes, so a tie is not left to chance.
  remaining.sort((a, b) => b.mix[0] - a.mix[0] || b.mix[1] - a.mix[1] || b.mix[2] - a.mix[2]);

  const distance = (mix: number[]) =>
    mix.reduce((sum, amount, i) => sum + (have[i] + amount - target) ** 2, 0);

  while (selected.length < count && remaining.length > 0) {
    let best = 0;
    for (let i = 1; i < remaining.length; i++) {
      if (distance(remaining[i].mix) < distance(remaining[best].mix)) best = i;
    }
    const [{ group, mix }] = remaining.splice(best, 1);
    selected.push(...group);
    mix.forEach((amount, i) => (have[i] += amount));
  }

  return selected;
}

type BankQuestion = Selectable & { questionText: string; metadata?: unknown };

/** Questions about one recording or one passage stay together; other questions stand alone. */
function groupQuestions<T extends BankQuestion>(sectionType: SectionType, questions: T[]): T[][] {
  const metadataOf = (q: T) => (q.metadata ?? {}) as { audioUrl?: string; passage?: string };

  if (sectionType === SectionType.LISTENING) {
    return groupByPassage(questions, (q) => metadataOf(q).audioUrl ?? "").map((group) => group.items);
  }
  if (sectionType === SectionType.READING) {
    return groupByPassage(attachPassages(questions), (q) => metadataOf(q).passage ?? q.questionText).map(
      (group) => group.items,
    );
  }
  return questions.map((question) => [question]);
}

/**
 * Picks the questions for one section of a test. Questions the student has seen in an earlier test
 * are left out while enough others remain. `questions` must be in the order in which they were written.
 */
export function selectSectionQuestions<T extends BankQuestion>(
  sectionType: SectionType,
  questions: T[],
  count: number,
  seen: Set<string>,
): T[] {
  const groups = groupQuestions(sectionType, questions);
  const unseen = groups.filter((group) => !group.some((q) => seen.has(q.questionText)));
  return selectBalancedGroups(unseen.flat().length >= count ? unseen : groups, count);
}
