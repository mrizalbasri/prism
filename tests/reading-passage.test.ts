import { describe, expect, it } from "vitest";
import { attachPassages, splitReadingQuestion } from "@/lib/reading-passage";
import { getRandomQuestions } from "@/lib/questions";
import { groupReadingQuestions } from "@/components/student/test/testSummary";

const climate = "Climate change is one of the most pressing issues facing humanity in our time.";
const robots = "Robots now assemble most of the cars that are sold around the world every year.";
const quoted = (passage: string, question: string) => `Read the passage:\n\n"${passage}"\n\n${question}`;

describe("splitReadingQuestion", () => {
  it("separates the passage from the question", () => {
    expect(splitReadingQuestion(quoted(climate, "What is the main idea?"))).toEqual({
      passage: climate,
      question: "What is the main idea?",
    });
  });

  it("keeps quotes inside the passage and inside the question", () => {
    const passage = `${climate} Experts call it "urgent" and ask for action.`;
    const question = 'What does the word "urgent" mean?';
    expect(splitReadingQuestion(quoted(passage, question))).toEqual({ passage, question });
  });

  it("leaves a question alone when its passage is stored separately", () => {
    const question = 'What does the word "pressing" mean?';
    expect(splitReadingQuestion(question, climate)).toEqual({ passage: climate, question });
  });
});

it("gives a follow-up question the passage of the question before it", () => {
  const questions = attachPassages([
    { questionText: quoted(climate, "Main idea?"), metadata: { topic: "Main Idea" } },
    { questionText: "Based on the same passage, what is the cause?", metadata: null },
    { questionText: quoted(robots, "Main idea?") },
  ]);
  expect(questions.map((q) => q.metadata)).toEqual([
    { topic: "Main Idea", passage: climate },
    { passage: climate },
    { passage: robots },
  ]);
});

it("gives every built-in reading question a passage", () => {
  const questions = getRandomQuestions("READING", Infinity);
  expect(questions.length).toBeGreaterThan(0);
  expect(questions.every((q) => q.metadata?.passage)).toBe(true);
});

it("shows each question next to its own passage", () => {
  const groups = groupReadingQuestions({
    section: "reading",
    durationMinutes: 12,
    questions: [
      { id: "a", prompt: quoted(robots, "About robots?"), metadata: { passage: robots } },
      { id: "b", prompt: "About the climate?", metadata: { passage: climate } },
      { id: "c", prompt: "Also about the climate?", metadata: { passage: climate } },
    ],
  });
  expect(groups.map((g) => [g.passage, g.questions.map((q) => [q.index, q.prompt])])).toEqual([
    [robots, [[0, "About robots?"]]],
    [climate, [[1, "About the climate?"], [2, "Also about the climate?"]]],
  ]);
});
