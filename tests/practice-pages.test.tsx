// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import WritingPracticePage from "@/app/student/writing/page";
import SpeakingPracticePage from "@/app/student/speaking/page";

const router = { push: vi.fn() };
vi.mock("next/navigation", () => ({ useRouter: () => router }));

const respond = (url: string) => {
  // Same field names as the API routes return
  if (url.startsWith("/api/writing/prompts"))
    return { prompts: [{ id: "w", title: "Goals", promptText: "Describe your goals.", type: "ESSAY", level: "BEGINNER", wordCountMin: 100, wordCountMax: 150 }] };
  if (url.startsWith("/api/speaking/scenarios"))
    return { scenarios: [{ id: "s", title: "Intro", description: "Introduce yourself", level: "BEGINNER", prompts: ["What is your major?"], isReadAlong: false, targetText: "" }] };
  return { submissions: [], sessions: [] };
};
vi.stubGlobal("fetch", vi.fn(async (url: string) => new Response(JSON.stringify(respond(url)))));
afterEach(cleanup);

it("shows the writing task and blocks an essay below the minimum", async () => {
  render(<WritingPracticePage />);
  expect(await screen.findByText(/Min\. 100 kata/)).toBeTruthy();
  (await screen.findByRole("button", { name: /Mulai Menulis/ })).click();
  expect(await screen.findByText("Describe your goals.")).toBeTruthy();
  expect(await screen.findByText(/0 \/ 100 kata/)).toBeTruthy();
});

it("shows the questions of a speaking scenario", async () => {
  render(<SpeakingPracticePage />);
  (await screen.findByRole("button", { name: /Mulai Praktik/ })).click();
  expect(await screen.findByText("What is your major?")).toBeTruthy();
});
