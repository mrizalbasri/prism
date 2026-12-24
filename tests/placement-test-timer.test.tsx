// @vitest-environment happy-dom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

import { usePlacementTest } from "@/components/student/test/usePlacementTest";

const section = (name: string) => ({ section: name, durationMinutes: 1, questions: [] });
let sections: ReturnType<typeof section>[];
let fetcher: ReturnType<typeof vi.fn>;

const completedSaves = () =>
  fetcher.mock.calls
    .filter(([url]) => url === "/api/test/save")
    .map(([, init]) => JSON.parse(init.body))
    .filter((body) => body.isCompleted);

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

async function start() {
  const { result } = renderHook(() => usePlacementTest());
  await advance(0);
  expect(result.current.timeLeft).toBe(60);
  return result;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("scrollTo", vi.fn());
  localStorage.clear();
  sections = [section("writing"), section("speaking")];
  fetcher = vi.fn(async (url: string) =>
    Response.json(
      url === "/api/test/state"
        ? { attempt: null, sections, activeSectionIndex: 0, activeRemainingSeconds: 60 }
        : {},
    ),
  );
  vi.stubGlobal("fetch", fetcher);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("keeps counting down while the student types without pausing", async () => {
  const result = await start();
  for (let i = 1; i <= 40; i++) {
    act(() => result.current.setWritingResponse("a".repeat(i)));
    await advance(500);
  }
  expect(result.current.timeLeft).toBe(40);
});

it("saves the latest answer once and opens the next section when time runs out", async () => {
  const result = await start();
  act(() => result.current.setWritingResponse("final essay"));
  await advance(60_000);

  expect(completedSaves()).toHaveLength(1);
  expect(completedSaves()[0]).toMatchObject({ currentSection: "writing", writingResponse: "final essay" });
  expect(result.current.sectionIndex).toBe(1);
  expect(result.current.timeLeft).toBe(60);
});

it("waits for a running upload and submits its recording", async () => {
  sections = [section("speaking")];
  const result = await start();
  act(() => result.current.setIsUploadingAudio(true));
  await advance(60_000);
  await advance(5_000);
  expect(completedSaves()).toHaveLength(0);

  act(() => {
    result.current.setAudioUrlState("/uploads/audio/a.webm");
    result.current.setIsUploadingAudio(false);
  });
  await advance(0);

  expect(completedSaves()[0].speakingAudioUrl).toBe("/uploads/audio/a.webm");
  expect(router.push).toHaveBeenCalledWith("/student/result");
});

it("stops waiting for an upload before the server's grace period ends", async () => {
  sections = [section("speaking")];
  const result = await start();
  act(() => result.current.setIsUploadingAudio(true));
  await advance(60_000);
  await advance(19_000);
  expect(completedSaves()).toHaveLength(0);
  await advance(2_000);
  // The last section is saved when it closes and again by the submit.
  expect(completedSaves()).toHaveLength(2);

  act(() => result.current.setIsUploadingAudio(false));
  await advance(5_000);
  expect(completedSaves()).toHaveLength(2);
});

it.each([
  ["the reason from the server", { error: "Tes Anda sedang dinilai." }, 403, "Tes Anda sedang dinilai."],
  ["a general message without a reason", null, 500, "Gagal memulai tes. Coba muat ulang halaman."],
])("shows %s when the test cannot start", async (_, body, status, message) => {
  fetcher.mockImplementation(async () => new Response(body && JSON.stringify(body), { status }));
  const { result } = renderHook(() => usePlacementTest());
  await advance(0);

  expect(result.current.error).toBe(message);
  expect(result.current.isLoading).toBe(false);
  expect(fetcher).toHaveBeenCalledTimes(1);
});
