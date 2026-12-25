// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

import StudentTestPage from "@/app/student/test/page";
import ConnectionWaitOverlay from "@/components/student/test/ConnectionWaitOverlay";
import { usePlacementTest } from "@/components/student/test/usePlacementTest";

const section = (name: string) => ({ section: name, durationMinutes: 1, questions: [] });
let sections: ReturnType<typeof section>[];
let activeSectionIndex: number;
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
  activeSectionIndex = 0;
  // Like the server: finishing a section opens the next one
  fetcher = vi.fn(async (url: string, init?: RequestInit) => {
    if (url === "/api/test/save" && JSON.parse(String(init?.body)).isCompleted) {
      activeSectionIndex = Math.min(activeSectionIndex + 1, sections.length - 1);
    }
    return Response.json(
      url === "/api/test/state" ? { attempt: null, sections, activeSectionIndex, activeRemainingSeconds: 60 } : {},
    );
  });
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
  expect(completedSaves()).toHaveLength(1);

  act(() => result.current.setIsUploadingAudio(false));
  await advance(5_000);
  expect(completedSaves()).toHaveLength(1);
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

const goOffline = () => {
  const online = fetcher.getMockImplementation() as (url: string, init?: RequestInit) => Promise<Response>;
  fetcher.mockRejectedValue(new TypeError("Failed to fetch"));
  return () => fetcher.mockImplementation(online);
};

it("stays in the section while offline and opens the next one once the connection is back", async () => {
  const result = await start();
  const goOnline = goOffline();
  act(() => result.current.setWritingResponse("offline essay"));
  await act(() => result.current.moveNext());

  expect(result.current.sectionIndex).toBe(0);
  expect(result.current.isWaitingForConnection).toBe(false);
  expect(result.current.saveError).toContain("Seksi berikutnya terbuka setelah koneksi kembali");
  expect(result.current.saveError).toContain("30 detik setelah waktu habis");
  expect(result.current.saveError).not.toContain("aman");
  expect(localStorage.getItem("prism_test_backup")).toContain("offline essay");

  fetcher.mockClear();
  goOnline();
  await act(() => result.current.moveNext());
  expect(completedSaves()).toHaveLength(1);
  expect(completedSaves()[0]).toMatchObject({ currentSection: "writing", writingResponse: "offline essay" });
  expect(result.current.sectionIndex).toBe(1);
  expect(result.current.saveError).toBeNull();
  expect(localStorage.getItem("prism_test_backup")).toBeNull();
});

it("waits for the connection when time runs out offline, then opens the next section with its full time", async () => {
  const result = await start();
  const goOnline = goOffline();
  await advance(60_000);
  expect(result.current.isWaitingForConnection).toBe(true);
  await advance(20_000);
  expect(result.current.sectionIndex).toBe(0);

  goOnline();
  await advance(5_000);
  expect(result.current.isWaitingForConnection).toBe(false);
  expect(result.current.sectionIndex).toBe(1);
  expect(result.current.timeLeft).toBe(60);

  fetcher.mockClear();
  await advance(10_000);
  expect(completedSaves()).toHaveLength(0);
});

it("sends answers typed offline by itself when the connection returns in time", async () => {
  const result = await start();
  const goOnline = goOffline();
  act(() => result.current.setWritingResponse("typed offline"));
  await advance(60_000);
  expect(localStorage.getItem("prism_test_backup")).toContain("typed offline");

  fetcher.mockClear();
  goOnline();
  await advance(5_000);
  expect(completedSaves()).toHaveLength(1);
  expect(completedSaves()[0].writingResponse).toBe("typed offline");
  expect(localStorage.getItem("prism_test_backup")).toBeNull();
});

it("moves on when the section was closed but the next one could not be loaded", async () => {
  const result = await start();
  const online = fetcher.getMockImplementation() as (url: string, init?: RequestInit) => Promise<Response>;
  fetcher.mockImplementation(async (url: string, init?: RequestInit) =>
    url === "/api/test/state" ? new Response(null, { status: 500 }) : online(url, init),
  );
  await advance(60_000);
  expect(result.current.isWaitingForConnection).toBe(true);
  expect(result.current.sectionIndex).toBe(0);

  fetcher.mockImplementation(async (url: string, init?: RequestInit) =>
    url === "/api/test/save" ? Response.json({ code: "COMPLETED" }, { status: 400 }) : online(url, init),
  );
  await advance(5_000);
  expect(result.current.isWaitingForConnection).toBe(false);
  expect(result.current.sectionIndex).toBe(1);
});

it("moves only one section when next is pressed twice", async () => {
  sections = [section("writing"), section("speaking"), section("reading")];
  const result = await start();
  await act(() => Promise.all([result.current.moveNext(), result.current.moveNext()]));
  expect(completedSaves()).toHaveLength(1);
  expect(result.current.sectionIndex).toBe(1);
});

it("shows the questions that arrive when a section opens", async () => {
  const result = await start();
  expect(result.current.sections[1].questions).toEqual([]);
  sections = [section("writing"), { ...section("speaking"), questions: [{ id: "SPEAKING_PROMPT", prompt: "Talk" }] as never[] }];
  await act(() => result.current.moveNext());
  expect(result.current.currentSection?.questions).toHaveLength(1);
});

it("closes the empty-questions dialog when time runs out, so it cannot skip the next section", async () => {
  render(<StudentTestPage />);
  await advance(0);
  fireEvent.click(screen.getByRole("button", { name: /Lanjut Seksi/ }));
  expect(screen.queryByText("Masih Ada Soal Kosong")).not.toBeNull();

  await advance(60_000);
  expect(screen.queryByText(/Seksi 2 dari 2/)).not.toBeNull();
  expect(screen.queryByText("Masih Ada Soal Kosong")).toBeNull();
});

it("tells a waiting student how long unsent answers are still accepted", () => {
  render(<ConnectionWaitOverlay />);
  expect(screen.getByRole("alertdialog").textContent).toContain("30 detik");
});

it("opens the next section when the server has already closed this one", async () => {
  const result = await start();
  const online = fetcher.getMockImplementation() as (url: string) => Promise<Response>;
  activeSectionIndex = 1;
  fetcher.mockImplementation(async (url: string) =>
    url === "/api/test/save" ? Response.json({ code: "TIMED_OUT" }, { status: 403 }) : online(url),
  );
  await act(() => result.current.moveNext());
  expect(result.current.sectionIndex).toBe(1);
});

it("keeps the last section open until the student confirms", async () => {
  sections = [section("speaking")];
  const result = await start();
  await act(() => result.current.moveNext());
  expect(result.current.isSubmitModalOpen).toBe(true);
  expect(completedSaves()).toHaveLength(0);

  await act(() => result.current.submitTest());
  expect(completedSaves()).toHaveLength(1);
  expect(router.push).toHaveBeenCalledWith("/student/result");
});
