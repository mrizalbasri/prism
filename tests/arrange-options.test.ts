import { describe, expect, it } from "vitest";
import { arrangeOptions } from "@/lib/arrange-options";
import { seedListeningTracks, seedReadingPassages } from "@/lib/comprehension-seed-data";
import { getExercisesByLevel } from "@/lib/grammar-exercises";

const shares = (questions: { id: string; options: string[]; correctAnswer: string }[]) => {
  const counts = [0, 0, 0, 0];
  for (const q of questions) counts[arrangeOptions(q.options, q.id).indexOf(q.correctAnswer)] += 1;
  return counts.map((count) => count / questions.length);
};

describe("arrangeOptions", () => {
  it("keeps every option and always gives a question the same order", () => {
    const options = ["go", "goes", "going", "gone"];
    const arranged = arrangeOptions(options, "g001");
    expect([...arranged].sort()).toEqual([...options].sort());
    expect(arrangeOptions([...options].reverse(), "g001")).toEqual(arranged);
  });

  it("spreads the correct answers of the practice questions over all positions", () => {
    const grammar = getExercisesByLevel(undefined).filter((q) => q.options) as { id: string; options: string[]; correctAnswer: string }[];
    for (const share of shares(grammar)) {
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThanOrEqual(0.5);
    }

    // Database ids differ per installation, so try many of them
    const material = [...seedReadingPassages, ...seedListeningTracks].flatMap((item) => item.questions);
    const many = Array.from({ length: 20 }, (_, n) => material.map((q, i) => ({ ...q, id: `cmy2h8og${n}x${i}` }))).flat();
    for (const share of shares(many)) {
      expect(share).toBeGreaterThan(0.2);
      expect(share).toBeLessThan(0.3);
    }
  });
});
