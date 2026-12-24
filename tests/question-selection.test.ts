import { describe, expect, it } from "vitest";
import { selectBalancedGroups } from "@/lib/question-selection";

type Level = "EASY" | "MEDIUM" | "HARD";
type Question = { id: string; difficulty: Level };

function bank(easy: number, medium: number, hard: number): Question[] {
  const make = (difficulty: Level, n: number) =>
    Array.from({ length: n }, (_, i) => ({ id: `${difficulty}-${i}`, difficulty }));
  return [...make("EASY", easy), ...make("MEDIUM", medium), ...make("HARD", hard)];
}

const singles = (questions: Question[]) => questions.map((q) => [q]);

function mix(questions: { difficulty: string }[]) {
  const count = (level: Level) => questions.filter((q) => q.difficulty === level).length;
  return `${count("EASY")}/${count("MEDIUM")}/${count("HARD")}`;
}

/** The different mixes that 200 students would get. */
function mixesFor(pick: () => { difficulty: string }[]) {
  return [...new Set(Array.from({ length: 200 }, () => mix(pick())))];
}

describe("selectBalancedGroups", () => {
  it("gives every student the same equal mix, whatever the bank holds most of", () => {
    expect(mixesFor(() => selectBalancedGroups(singles(bank(60, 20, 8)), 15))).toEqual(["5/5/5"]);
  });

  it("gives every student the same mix when the count cannot be split equally", () => {
    expect(mixesFor(() => selectBalancedGroups(singles(bank(20, 20, 20)), 10))).toEqual(["3/4/3"]);
  });

  it("fills a level that runs out from the others, the same way for everyone", () => {
    expect(mixesFor(() => selectBalancedGroups(singles(bank(20, 20, 1)), 15))).toEqual(["7/7/1"]);
  });

  it("still varies the questions between students and never repeats one", () => {
    const pick = () => selectBalancedGroups(singles(bank(20, 20, 20)), 15).map((q) => q.id);
    const seen = new Set(Array.from({ length: 200 }, pick).flat());

    expect(seen.size).toBe(60);
    expect(new Set(pick()).size).toBe(15);
  });

  it("uses the whole bank when it is smaller than the test", () => {
    expect(selectBalancedGroups(singles(bank(2, 1, 1)), 15)).toHaveLength(4);
    expect(selectBalancedGroups([], 15)).toEqual([]);
  });

  it("keeps the questions of one recording together and in order", () => {
    const recording = (name: string, difficulty: Level): Question[] =>
      [1, 2, 3, 4, 5].map((n) => ({ id: `${name}-${n}`, difficulty }));
    const groups = [
      ...["a", "b", "c", "d"].map((name) => recording(name, "EASY")),
      recording("e", "MEDIUM"),
      recording("f", "HARD"),
    ];
    const picked = selectBalancedGroups(groups, 15);

    expect(mix(picked)).toBe("5/5/5");
    for (let i = 0; i < picked.length; i += 5) {
      const name = picked[i].id.split("-")[0];
      expect(picked.slice(i, i + 5).map((q) => q.id)).toEqual([1, 2, 3, 4, 5].map((n) => `${name}-${n}`));
    }
  });
});
