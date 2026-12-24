// @vitest-environment happy-dom

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import StudentResultPage from "@/app/student/result/page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const RESULT = {
  testAttemptId: "attempt-1",
  completedAt: "2026-12-24T03:00:00.000Z",
  scores: {
    vocabulary: 82,
    grammar: 55,
    listening: 74,
    reading: 78,
    writing: 48,
    speaking: 61,
    total: 66,
  },
  level: "INTERMEDIATE",
  cefrLevel: "B2",
  overallScore: 66.4,
  levelDescription: "Kemampuan Anda sudah cukup baik untuk komunikasi sehari-hari.",
};

function question(id: string, isCorrect: boolean) {
  return {
    questionId: id,
    questionText: `Question ${id}`,
    options: ["go", "goes"],
    correctAnswer: "goes",
    selectedAnswer: isCorrect ? "goes" : "go",
    isCorrect,
    explanation: "She memakai goes.",
    metadata: null,
  };
}

const REVIEW = {
  sections: [
    {
      sectionType: "GRAMMAR",
      rawScore: 67,
      totalQuestions: 3,
      correctCount: 2,
      questions: [question("a", true), question("b", true), question("c", false)],
    },
    {
      sectionType: "WRITING",
      rawScore: 48,
      totalQuestions: 1,
      correctCount: 0,
      writingFeedback: {
        essay: "My campus is big.",
        wordCount: 4,
        feedback: { organization: "Tambahkan kalimat penutup.", suggestions: ["Tulis lebih panjang."] },
      },
    },
  ],
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => ({
      ok: true,
      status: 200,
      json: async () => (url.includes("/review") ? REVIEW : { hasResult: true, result: RESULT }),
    })),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("shows the level, score and CEFR estimate", async () => {
  render(<StudentResultPage />);
  expect(await screen.findByRole("heading", { level: 1, name: "Level Anda Intermediate" })).toBeTruthy();
  expect(screen.getByText("66")).toBeTruthy();
  expect(screen.getByText("B2")).toBeTruthy();
});

it("lists skills from the lowest score, each with its own practice link", async () => {
  render(<StudentResultPage />);
  const plan = await screen.findByRole("region", { name: "Mulai dari skor terendah" });
  const names = within(plan).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
  const links = within(plan).getAllByRole("link").map((a) => a.getAttribute("href"));

  expect(names).toEqual(["Writing", "Grammar", "Speaking", "Listening", "Reading", "Vocabulary"]);
  expect(links).toEqual(names.map((name) => `/student/${name!.toLowerCase()}`));
});

it("uses the official level limits for suggestions", async () => {
  render(<StudentResultPage />);
  // 55 is Intermediate (50 to 74), 78 is Advanced (75 and up).
  expect(await screen.findByText(/Dalami kalimat kompleks/)).toBeTruthy();
  expect(screen.getByText(/jurnal ilmiah dan artikel penelitian/)).toBeTruthy();
});

it("keeps question numbers when only wrong answers are shown", async () => {
  render(<StudentResultPage />);
  fireEvent.click(await screen.findByRole("button", { name: "Pembahasan (1 salah)" }));
  fireEvent.click(screen.getByRole("button", { name: "Hanya yang salah" }));

  expect(screen.getByText("Soal 3")).toBeTruthy();
  expect(screen.queryByText("Soal 1")).toBeNull();
});

it("shows the writing feedback with Indonesian labels", async () => {
  render(<StudentResultPage />);
  fireEvent.click(await screen.findByRole("button", { name: "Pembahasan (1 salah)" }));
  fireEvent.click(screen.getByRole("button", { name: "Writing" }));

  expect(screen.getByText("Susunan")).toBeTruthy();
  expect(screen.getByText("Tulis lebih panjang.")).toBeTruthy();
});
