// @vitest-environment happy-dom

import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import LandingHeader from "@/components/landing/LandingHeader";
import HeroSection from "@/components/landing/HeroSection";
import PlacementTestPreview from "@/components/landing/PlacementTestPreview";
import LearningModulesSection from "@/components/landing/LearningModulesSection";
import InteractiveDemo from "@/components/landing/InteractiveDemo";
import FaqAccordion from "@/components/landing/FaqAccordion";

afterEach(cleanup);

it("renders header links and toggles mobile navigation cleanly", () => {
  render(<LandingHeader user={null} />);
  expect(screen.getAllByText("Tes Penempatan").length).toBeGreaterThan(0);

  const toggle = screen.getByRole("button", { name: /Buka menu navigasi/i });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
});

it("renders the centered PRISM hero and switches all six skills interactively", () => {
  const { container } = render(<HeroSection user={null} />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Temukan level");
  expect(screen.getByText("coherent")).toBeTruthy();

  const sidebar = screen.getByRole("group", { name: "Daftar skill PRISM" });
  fireEvent.click(within(sidebar).getByRole("button", { name: /Writing/i }));
  expect(screen.getByText("This essay will discuss…")).toBeTruthy();
  expect(container.querySelector("img")?.getAttribute("src")).toBe("/practice/writing.webp");

  const miniBars = screen.getByRole("group", { name: "Ringkasan skor enam skill" });
  fireEvent.click(within(miniBars).getByRole("button", { name: /Speaking/i }));
  expect(screen.getByText("I'd rather start with the main finding first.")).toBeTruthy();
});

it("lets visitors switch sample skills and check answers in PlacementTestPreview", () => {
  render(<PlacementTestPreview />);
  expect(screen.getByText(/Choose the correct synonym/i)).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: /Plentiful/i }));
  expect(screen.getByText(/Tepat! Jawabannya "Plentiful"\./i)).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: /Soal berikutnya/i }));
  expect(screen.getByText(/The committee ___ reviewing/i)).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: /have been/i }));
  expect(screen.getByText(/Belum tepat\. Jawaban yang benar adalah "has been"\./i)).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: /Coba lagi/i }));
  expect(screen.queryByText(/Belum tepat/i)).toBeNull();
});

it("renders all six PRISM learning modules with practice artwork", () => {
  const { container } = render(<LearningModulesSection />);
  for (const label of ["Vocabulary", "Grammar", "Reading", "Listening", "Writing", "Speaking"]) {
    expect(screen.getByText(label)).toBeTruthy();
  }
  const icons = Array.from(container.querySelectorAll("img")).map((img) => img.getAttribute("src"));
  expect(icons).toEqual([
    "/practice/vocabulary.webp",
    "/practice/grammar.webp",
    "/practice/reading.webp",
    "/practice/listening.webp",
    "/practice/writing.webp",
    "/practice/speaking.webp",
  ]);
});

it("highlights draft errors inline and reveals AI feedback in InteractiveDemo", () => {
  const { container } = render(<InteractiveDemo />);
  expect(container.querySelectorAll("mark.demo-error-mark").length).toBe(0);

  fireEvent.click(screen.getByRole("button", { name: /Lihat Koreksi AI/i }));
  expect(container.querySelectorAll("mark.demo-error-mark").length).toBe(3);
  expect(screen.getByText("I went to the library yesterday to read a book.")).toBeTruthy();
  expect(screen.getByText("Skor draf 65/100")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Contoh 03" }));
  expect(screen.queryByText("Skor draf 65/100")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /Lihat Koreksi AI/i }));
  expect(screen.getByText("She is taller than her sister.")).toBeTruthy();
});

it("toggles FAQ items smoothly and keeps module guidance up to date", () => {
  render(<FaqAccordion />);
  const firstQuestion = screen.getByRole("button", {
    name: /Apakah Placement Test ini wajib/i,
  });
  expect(firstQuestion.getAttribute("aria-expanded")).toBe("true");

  const modulesQuestion = screen.getByRole("button", {
    name: /Bagaimana cara mengakses modul pembelajaran mandiri PRISM/i,
  });
  fireEvent.click(modulesQuestion);
  expect(modulesQuestion.getAttribute("aria-expanded")).toBe("true");
  expect(firstQuestion.getAttribute("aria-expanded")).toBe("false");
  expect(
    screen.getByText(/Vocabulary, Grammar, Reading, Listening, Writing, dan Speaking/i),
  ).toBeTruthy();
});
