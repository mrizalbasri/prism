import { describe, expect, it } from "vitest";
import { grammarBank } from "@/lib/question-bank/grammar";
import { readingBank } from "@/lib/question-bank/reading";
import { vocabularyBank } from "@/lib/question-bank/vocabulary";
import { selectSectionQuestions } from "@/lib/question-selection";
import { getSectionQuestions } from "@/lib/questions";
import { splitReadingQuestion } from "@/lib/reading-passage";

const banks = [["vocabulary", vocabularyBank], ["grammar", grammarBank], ["reading", readingBank]] as const;

describe.each(banks)("the %s bank", (_, bank) => {
  it("has 15 questions for each level", () => {
    for (const difficulty of ["EASY", "MEDIUM", "HARD"]) {
      expect(bank.filter((q) => q.difficulty === difficulty)).toHaveLength(15);
    }
  });

  it("has no repeated questions and four different options with one correct answer", () => {
    expect(new Set(bank.map((q) => q.questionText)).size).toBe(bank.length);
    for (const q of bank) {
      expect(new Set(q.options).size, q.questionText).toBe(4);
      expect(q.options, q.questionText).toContain(q.correctAnswer);
      expect(q.explanation, q.questionText).toBeTruthy();
    }
  });

  it("does not give the answer away by its position or length", () => {
    const positions = [0, 1, 2, 3].map((i) => bank.filter((q) => q.options[i] === q.correctAnswer).length);
    expect(Math.min(...positions)).toBeGreaterThanOrEqual(8);

    const longest = bank.filter((q) =>
      q.options.every((o) => o === q.correctAnswer || o.length < q.correctAnswer.length),
    );
    expect(longest.length / bank.length).toBeLessThan(0.45);
  });
});

it("has nine reading passages with five questions each", () => {
  const counts = new Map<string, number>();
  for (const q of readingBank) {
    const { passage, question } = splitReadingQuestion(q.questionText);
    expect(question).not.toContain("Read the passage");
    counts.set(passage!, (counts.get(passage!) ?? 0) + 1);
  }
  expect([...counts.values()]).toEqual(Array(9).fill(5));
});

describe("selectSectionQuestions", () => {
  const select = (type: "VOCABULARY" | "READING", count: number, seen: string[] = []) =>
    selectSectionQuestions(type, getSectionQuestions(type), count, new Set(seen));

  it("asks a reading section about a few whole passages", () => {
    for (let i = 0; i < 20; i++) {
      const selected = select("READING", 10);
      const passages = new Set(selected.map((q) => q.metadata?.passage));
      expect(selected.length).toBeGreaterThanOrEqual(10);
      expect(selected.length).toBeLessThanOrEqual(14);
      expect(passages.size).toBeLessThanOrEqual(3);
    }
  });

  it("gives a student three tests without a repeated vocabulary question", () => {
    const seen: string[] = [];
    for (let i = 0; i < 3; i++) seen.push(...select("VOCABULARY", 15, seen).map((q) => q.questionText));
    expect(new Set(seen).size).toBe(45);
  });

  it("uses known questions again when too few new ones are left", () => {
    const all = getSectionQuestions("VOCABULARY").map((q) => q.questionText);
    expect(select("VOCABULARY", 15, all)).toHaveLength(15);
  });
});
