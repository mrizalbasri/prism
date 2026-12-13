// @vitest-environment happy-dom

import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import VocabularyFlashcard from "@/components/student/vocabulary/VocabularyFlashcard";
import VocabularySessionResults from "@/components/student/vocabulary/VocabularySessionResults";
import VocabularySessionStart from "@/components/student/vocabulary/VocabularySessionStart";
import { initialStats, recordReview } from "@/components/student/vocabulary/sessionStats";

afterEach(cleanup);

it("keeps category icons decorative and preserves category selection", () => {
  const onCategoryChange = vi.fn();
  render(<VocabularySessionStart category="ALL" onCategoryChange={onCategoryChange} onStart={vi.fn()} />);
  expect(screen.getByRole("button", { pressed: true }).textContent).toContain("Semua Kategori");
  const technical = screen.getByRole("button", { name: /Technical/ });
  expect(technical.querySelector("img")?.getAttribute("src")).toBe("/practice/technical.webp");
  fireEvent.click(technical);
  expect(onCategoryChange).toHaveBeenCalledWith("TECHNICAL");
});

it("keeps all five recall ratings in order with the new indicators", () => {
  const onReview = vi.fn();
  render(<VocabularyFlashcard
    card={{ id: "1", word: "Study", level: "Beginner", definition: "Belajar", example: "I study.", reviewCount: 0, lastReviewed: null, nextReview: null }}
    isFlipped onFlip={vi.fn()} onReview={onReview}
  />);
  for (const name of ["Lupa", "Sulit", "Cukup", "Baik", "Mudah"]) {
    fireEvent.click(screen.getByRole("button", { name }));
  }
  expect(onReview.mock.calls).toEqual([[1], [2], [3], [4], [5]]);
});

it("shows the longest streak even when the last review was incorrect", () => {
  const stats = [true, true, false, true, false].reduce(recordReview, initialStats);
  expect(stats).toEqual({ streak: 0, bestStreak: 2, correctAnswers: 3, cardsReviewed: 5 });
  render(<VocabularySessionResults stats={stats} onReset={vi.fn()} />);
  expect(screen.getByText("Streak terbaik").parentElement?.textContent).toBe("2Streak terbaik");
  expect(screen.getByText("60%")).toBeTruthy();
});
