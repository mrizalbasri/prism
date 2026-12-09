// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ComprehensionQuestionList } from "@/components/student/comprehension/ComprehensionQuestionList";
import type { SanitizedComprehensionQuestion } from "@/lib/comprehension-practice";

const SAMPLE_QUESTIONS: SanitizedComprehensionQuestion[] = [
  {
    id: "q1",
    orderIndex: 0,
    questionText: "What is the main topic of the passage?",
    options: ["Climate change", "Urban transport"],
    skillTag: "Main Idea",
  },
  {
    id: "q2",
    orderIndex: 1,
    questionText: "Which detail supports the author's claim?",
    options: ["Rising ridership", "Lower fuel tax"],
    skillTag: "Detail",
  },
];

describe("ComprehensionQuestionList", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders number navigator with amber styling for unanswered questions and anchor links", () => {
    render(
      <ComprehensionQuestionList
        questions={SAMPLE_QUESTIONS}
        answers={{ q1: "Climate change" }}
        onSelectAnswer={vi.fn()}
        onSubmit={vi.fn()}
        isSubmitting={false}
      />
    );

    const nav = screen.getByTestId("comprehension-number-nav");
    const links = nav.querySelectorAll("a");
    expect(links).toHaveLength(2);

    expect(links[0].getAttribute("href")).toBe("#comprehension-question-1");
    expect(links[0].getAttribute("data-answered")).toBe("true");
    expect(links[0].getAttribute("aria-label")).toBe("Soal 1, sudah dijawab");
    expect(links[0].className).toContain("bg-emerald-600");

    expect(links[1].getAttribute("href")).toBe("#comprehension-question-2");
    expect(links[1].getAttribute("data-answered")).toBe("false");
    expect(links[1].getAttribute("aria-label")).toBe("Soal 2, belum dijawab");
    expect(links[1].className).toContain("border-amber-400");

    const card1 = screen.getByTestId("comprehension-question-1");
    const card2 = screen.getByTestId("comprehension-question-2");
    expect(card1.id).toBe("comprehension-question-1");
    expect(card1.className).toContain("border-gray-150");
    expect(card2.id).toBe("comprehension-question-2");
    expect(card2.className).toContain("border-amber-200");

    expect(screen.getByText("1 / 2 terjawab")).toBeTruthy();
    expect(screen.getByText("Masih ada 1 nomor yang belum dijawab.")).toBeTruthy();
  });

  it("supports teal accent, answer selection, and submits once all questions are answered", () => {
    const onSelectAnswer = vi.fn();
    const onSubmit = vi.fn();

    render(
      <ComprehensionQuestionList
        questions={SAMPLE_QUESTIONS}
        answers={{ q1: "Climate change", q2: "Rising ridership" }}
        onSelectAnswer={onSelectAnswer}
        onSubmit={onSubmit}
        isSubmitting={false}
        accent="teal"
        error="Terjadi kesalahan jaringan"
      />
    );

    const nav = screen.getByTestId("comprehension-number-nav");
    const links = nav.querySelectorAll("a");
    expect(links[0].className).toContain("bg-teal-600");
    expect(links[1].getAttribute("data-answered")).toBe("true");

    fireEvent.click(screen.getByText("Urban transport"));
    expect(onSelectAnswer).toHaveBeenCalledWith("q1", "Urban transport");

    expect(screen.getByText("Terjadi kesalahan jaringan")).toBeTruthy();

    const submitButton = screen.getByRole("button", {
      name: /Kumpulkan & Lihat Pembahasan/i,
    }) as HTMLButtonElement;
    expect(submitButton.disabled).toBe(false);
    fireEvent.click(submitButton);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
