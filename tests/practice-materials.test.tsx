// @vitest-environment happy-dom

import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ReadingPassageList } from "@/components/student/reading/ReadingPassageList";
import { ListeningTrackList } from "@/components/student/listening/ListeningTrackList";

afterEach(cleanup);

const campus = {
  id: "reading-1", category: "CAMPUS", title: "Campus Library", description: "Library services",
  level: "BEGINNER", sessionCount: 0, bestScore: null, estimatedMinutes: 6, questionCount: 4,
} as const;

function filters() {
  return {
    levelFilter: "" as const, categoryFilter: "" as const, onlyNew: false, isLoading: false,
    onOnlyNewChange: vi.fn(), onLevelChange: vi.fn(), onCategoryChange: vi.fn(),
  };
}

it("keeps a zero score distinct from unread material and opens the selected reading", () => {
  const onSelectPassage = vi.fn();
  const props = {
    ...filters(), onSelectPassage,
    passages: [campus, { ...campus, id: "reading-2", title: "Networks", category: "TECHNOLOGY" as const, sessionCount: 1, bestScore: 0 }],
  };
  const { rerender } = render(<ReadingPassageList {...props} />);
  expect(screen.getByText("Terbaik 0%", { exact: false })).toBeTruthy();
  fireEvent.click(screen.getByRole("checkbox", { name: "Belum dikerjakan" }));
  expect(props.onOnlyNewChange).toHaveBeenCalledWith(true);
  rerender(<ReadingPassageList {...props} onlyNew />);
  expect(screen.queryByText("Networks")).toBeNull();
  const card = screen.getByRole("button", { name: /Campus Library/ });
  expect(card.querySelector("img")?.getAttribute("src")).toBe("/practice/campus.webp");
  fireEvent.click(card);
  expect(onSelectPassage).toHaveBeenCalledWith("reading-1");
});

it("shows listening duration, preserves the audio source and clears all filters", () => {
  const onSelectTrack = vi.fn();
  const props = {
    ...filters(), onSelectTrack,
    tracks: [{ ...campus, category: "CAMPUS_ANNOUNCEMENT" as const, id: "audio-1", sessionCount: 2,
      bestScore: 88, speakerVoice: "en", hasAudioFile: true }],
  };
  const { rerender } = render(<ListeningTrackList {...props} />);
  expect(screen.getByText("±6 menit")).toBeTruthy();
  expect(screen.getByText("Audio Studio")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Pengumuman Kampus/ }));
  expect(onSelectTrack).toHaveBeenCalledWith("audio-1");
  rerender(<ListeningTrackList {...props} onlyNew levelFilter="BEGINNER" categoryFilter="CAMPUS_ANNOUNCEMENT" />);
  expect(screen.getByRole("status").textContent).toContain("sudah dikerjakan");
  fireEvent.click(screen.getByRole("button", { name: "Hapus filter" }));
  expect(props.onOnlyNewChange).toHaveBeenCalledWith(false);
  expect(props.onLevelChange).toHaveBeenCalledWith("");
  expect(props.onCategoryChange).toHaveBeenCalledWith("");
});
