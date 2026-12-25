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
  expect(screen.getByText("CEFR B2")).toBeTruthy();
});

it("shows the rounded score of all six skills", async () => {
  render(<StudentResultPage />);
  const scores = await screen.findByRole("region", { name: "Analisis Kompetensi per Bidang" });
  expect(within(scores).getAllByRole("listitem").map((item) => item.querySelector("h3")!.textContent)).toEqual([
    "Vocabulary", "Grammar", "Listening", "Reading", "Writing", "Speaking",
  ]);
  expect(within(scores).getByText("74")).toBeTruthy();
});

it("links to the practice of all six skills", async () => {
  render(<StudentResultPage />);
  const practice = await screen.findByRole("region", { name: /Siap Meningkatkan/ });
  expect(within(practice).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(
    ["vocabulary", "grammar", "listening", "reading", "writing", "speaking"].map((skill) => `/student/${skill}`),
  );
});

it.each([
  ["BEGINNER", 0, "Level Anda Beginner", "Bangun fondasi yang kuat"],
  ["INTERMEDIATE", 66.4, "Level Anda Intermediate", "Tingkatkan konsistensi dan rasa percaya diri"],
  ["ADVANCED", 100, "Level Anda Advanced", "Pertajam ketepatan bahasa akademik"],
])("shows the advice for %s with a total of %s", async (level, overallScore, heading, advice) => {
  vi.mocked(fetch).mockImplementation(async (url) =>
    Response.json(String(url).includes("/review") ? REVIEW : { hasResult: true, result: { ...RESULT, level, overallScore } }),
  );
  render(<StudentResultPage />);
  expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeTruthy();
  expect(screen.getByRole("heading", { level: 2, name: advice })).toBeTruthy();
  expect(screen.getByText(String(Math.round(overallScore)))).toBeTruthy();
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
