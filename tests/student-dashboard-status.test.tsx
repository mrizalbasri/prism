// @vitest-environment happy-dom

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import StudentDashboardPage from "@/app/student/page";

// One router object, as in Next.js: a new one per render would reload the dashboard forever.
const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

function serve(status: string | undefined, allowRetake = false) {
  const responses: Record<string, unknown> = {
    "/api/auth/me": { user: { id: "u", fullName: "Siti Uji", email: "s@example.com", cohort: "2024", major: "Accounting", hasModuleAccess: false, allowRetake } },
    "/api/student/result": { hasResult: false, status },
    "/api/student/stats": {},
    "/api/student/history": { history: [] },
  };
  vi.stubGlobal("fetch", vi.fn(async (url: string) => Response.json(responses[url])));
}

const startButton = () => screen.queryByRole("button", { name: /Mulai Placement Test/ });

beforeEach(() => vi.clearAllMocks());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([
  ["FAILED", "Penilaian tes Anda tertunda"],
  ["SUBMITTED", "Tes Anda sedang dinilai"],
  ["PROCESSING", "Tes Anda sedang dinilai"],
])("explains a %s test instead of offering a new one", async (status, heading) => {
  serve(status);
  render(<StudentDashboardPage />);

  expect(await screen.findByRole("heading", { name: heading })).toBeTruthy();
  expect(startButton()).toBeNull();
});

it.each([
  ["a new student", undefined, false],
  ["a student in the middle of a test", "IN_PROGRESS", false],
  ["a failed student with permission to retake", "FAILED", true],
])("offers the test to %s", async (_, status, allowRetake) => {
  serve(status, allowRetake);
  render(<StudentDashboardPage />);

  expect(await screen.findByRole("button", { name: /Mulai Placement Test/ })).toBeTruthy();
  expect(screen.queryByText(/Penilaian tes Anda tertunda/)).toBeNull();
});
