// @vitest-environment happy-dom

import { afterEach, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import LandingHeader from "@/components/landing/LandingHeader";
import HeroSection from "@/components/landing/HeroSection";
import PlacementTestPreview from "@/components/landing/PlacementTestPreview";
import LearningModulesSection from "@/components/landing/LearningModulesSection";
import InteractiveDemo from "@/components/landing/InteractiveDemo";
import FaqAccordion from "@/components/landing/FaqAccordion";
import FinalCtaSection from "@/components/landing/FinalCtaSection";
import LandingFooter from "@/components/landing/LandingFooter";

afterEach(cleanup);

it("renders header links, handles Escape/outside close, and toggles inert mobile drawer", () => {
  render(<LandingHeader isAuthenticated={false} destination="/register" />);
  expect(screen.getAllByText("Tes Penempatan").length).toBeGreaterThan(0);

  const toggle = screen.getByRole("button", { name: /Buka menu navigasi/i });
  const mobileNav = document.getElementById("landing-mobile-menu");
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(mobileNav?.hasAttribute("inert")).toBe(true);

  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  expect(mobileNav?.hasAttribute("inert")).toBe(false);

  fireEvent.keyDown(document, { key: "Escape" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(toggle);
  expect(mobileNav?.hasAttribute("inert")).toBe(true);

  fireEvent.click(toggle);
  fireEvent.pointerDown(document.body);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
});

it("shows dashboard links for authenticated users across header, hero, final CTA, and footer", () => {
  render(
    <>
      <LandingHeader isAuthenticated destination="/admin/dashboard" />
      <HeroSection isAuthenticated destination="/admin/dashboard" />
      <FinalCtaSection isAuthenticated destination="/admin/dashboard" />
      <LandingFooter isAuthenticated destination="/admin/dashboard" />
    </>,
  );

  const dashboardLinks = screen.getAllByRole("link", { name: /Dashboard/i });
  expect(dashboardLinks.length).toBeGreaterThanOrEqual(4);
  for (const link of dashboardLinks) {
    expect(link.getAttribute("href")).toBe("/admin/dashboard");
  }
  expect(screen.getByRole("link", { name: /Lihat Modul/i }).getAttribute("href")).toBe(
    "#ai-learning",
  );
  expect(screen.getByRole("link", { name: /PRISM, kembali ke atas/i }).getAttribute("href")).toBe(
    "#top",
  );
});

it("switches all six skills in HeroSection without dropping keyboard focus on mini bars", () => {
  const { container } = render(<HeroSection isAuthenticated={false} destination="/register" />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Temukan level");
  expect(screen.getByText("coherent")).toBeTruthy();

  const sidebar = screen.getByRole("group", { name: "Daftar skill PRISM" });
  fireEvent.click(within(sidebar).getByRole("button", { name: /Writing/i }));
  expect(screen.getByText("This essay will discuss…")).toBeTruthy();
  expect(container.querySelector("img")?.getAttribute("src")).toBe("/practice/writing.webp");

  const miniBars = screen.getByRole("group", { name: "Ringkasan skor enam skill" });
  const speakingBtn = within(miniBars).getByRole("button", { name: /Speaking/i });
  speakingBtn.focus();
  fireEvent.click(speakingBtn);
  expect(screen.getByText("I'd rather start with the main finding first.")).toBeTruthy();
  expect(document.activeElement).toBe(speakingBtn);
});

it("switches sample skills, shows Reading excerpt, and preserves answers in PlacementTestPreview", () => {
  render(<PlacementTestPreview />);
  expect(screen.getByText(/Choose the correct synonym/i)).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: /Plentiful/i }));
  expect(screen.getByText(/Tepat! Jawabannya "Plentiful"\./i)).toBeTruthy();

  const skillRail = screen.getByRole("group", { name: "Pilih contoh skill tes" });
  fireEvent.click(within(skillRail).getByRole("button", { name: /Reading/i }));
  expect(screen.getByText(/battery storage remained the main bottleneck/i)).toBeTruthy();

  fireEvent.click(within(skillRail).getByRole("button", { name: /Vocabulary/i }));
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

it("highlights draft errors inline, toggles aria-expanded, and renders semantic diffs in InteractiveDemo", () => {
  const { container } = render(<InteractiveDemo />);
  const toggleBtn = screen.getByRole("button", { name: /Lihat Koreksi AI/i });
  expect(toggleBtn.getAttribute("aria-expanded")).toBe("false");
  expect(container.querySelectorAll("mark.demo-error-mark").length).toBe(0);

  fireEvent.click(toggleBtn);
  expect(toggleBtn.getAttribute("aria-expanded")).toBe("true");
  expect(container.querySelectorAll("mark.demo-error-mark").length).toBe(3);
  expect(container.querySelectorAll("del.demo-diff-old").length).toBe(3);
  expect(container.querySelectorAll("ins.demo-diff-new").length).toBe(3);
  expect(screen.getByText("I went to the library yesterday to read a book.")).toBeTruthy();
  expect(screen.getByText("Skor draf 65/100")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: /Tutup Koreksi/i }));
  expect(screen.queryByText("Skor draf 65/100")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: "Contoh 03" }));
  fireEvent.click(screen.getByRole("button", { name: /Lihat Koreksi AI/i }));
  expect(screen.getByText("She is taller than her sister.")).toBeTruthy();
});

it("toggles and collapses FAQ items with inert panels and lists all six modules", () => {
  render(<FaqAccordion />);
  const firstQuestion = screen.getByRole("button", {
    name: /Apakah Placement Test ini wajib/i,
  });
  expect(firstQuestion.getAttribute("aria-expanded")).toBe("true");

  fireEvent.click(firstQuestion);
  expect(firstQuestion.getAttribute("aria-expanded")).toBe("false");
  expect(document.getElementById("faq-answer-0")?.hasAttribute("inert")).toBe(true);

  const modulesQuestion = screen.getByRole("button", {
    name: /Bagaimana cara mengakses modul pembelajaran mandiri PRISM/i,
  });
  fireEvent.click(modulesQuestion);
  expect(modulesQuestion.getAttribute("aria-expanded")).toBe("true");
  expect(document.getElementById("faq-answer-3")?.hasAttribute("inert")).toBe(false);
  expect(
    screen.getByText(/Vocabulary, Grammar, Reading, Listening, Writing, dan Speaking/i),
  ).toBeTruthy();
});
