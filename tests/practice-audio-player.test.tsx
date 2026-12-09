// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PracticeAudioPlayer } from "@/components/student/listening/PracticeAudioPlayer";

class MockSpeechSynthesisUtterance {
  text: string;
  lang = "";
  rate = 1;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

describe("PracticeAudioPlayer", () => {
  const fetchMock = vi.fn();
  const speechCancelMock = vi.fn();
  const speechSpeakMock = vi.fn();
  const createObjectUrlMock = vi.fn(() => "blob:mock-piper-audio");
  const revokeObjectUrlMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("SpeechSynthesisUtterance", MockSpeechSynthesisUtterance);

    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      writable: true,
      value: {
        cancel: speechCancelMock,
        speak: speechSpeakMock,
        pause: vi.fn(),
        resume: vi.fn(),
      },
    });

    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: createObjectUrlMock,
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: revokeObjectUrlMock,
    });

    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("falls back from a broken recorded audio file to Piper TTS", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(new Blob(["wav-bytes"], { type: "audio/wav" }), {
        status: 200,
        headers: { "Content-Type": "audio/wav" },
      })
    );

    const { container } = render(
      <PracticeAudioPlayer
        trackId="track-1"
        audioUrl="/uploads/audio/broken.mp3"
        title="Campus Lecture"
      />
    );

    const player = screen.getByTestId("practice-audio-player");
    await waitFor(() => {
      expect(player.getAttribute("data-audio-mode")).toBe("file");
    });

    const audioEl = container.querySelector("audio");
    expect(audioEl).not.toBeNull();
    expect(audioEl?.getAttribute("src")).toBe("/uploads/audio/broken.mp3");

    fireEvent.error(audioEl!);

    await waitFor(() => {
      expect(player.getAttribute("data-audio-mode")).toBe("piper");
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/listening/tracks/track-1/audio",
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );
    expect(screen.getByTestId("audio-mode-badge").textContent).toBe("Piper AI Audio");
  });

  it("falls back from broken file to Piper 503 and then browser speech", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ error: "TTS offline" }), { status: 503 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ text: "Welcome to the university library." }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );

    const { container } = render(
      <PracticeAudioPlayer
        trackId="track-2"
        audioUrl="/uploads/audio/missing.mp3"
        title="Library Tour"
      />
    );

    const player = screen.getByTestId("practice-audio-player");
    await waitFor(() => {
      expect(player.getAttribute("data-audio-mode")).toBe("file");
    });

    fireEvent.error(container.querySelector("audio")!);

    await waitFor(() => {
      expect(player.getAttribute("data-audio-mode")).toBe("speech");
    });

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/listening/tracks/track-2/audio",
      expect.any(Object)
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/listening/tracks/track-2/tts-fallback",
      expect.any(Object)
    );
    expect(screen.getByTestId("audio-mode-badge").textContent).toBe("Mode Suara Browser");
  });

  it.each([401, 403])(
    "shows an auth error and does not fall back to browser speech on %i",
    async (status) => {
      fetchMock.mockResolvedValueOnce(new Response(null, { status }));

      render(
        <PracticeAudioPlayer
          trackId={`track-auth-${status}`}
          audioUrl={null}
          title="Locked Lecture"
          unlockedTranscript="Should not be spoken"
        />
      );

      const player = screen.getByTestId("practice-audio-player");
      await waitFor(() => {
        expect(player.getAttribute("data-audio-mode")).toBe("error");
      });

      expect(
        screen.getByText(
          "Sesi atau akses modul tidak valid. Muat ulang halaman atau login kembali."
        )
      ).toBeTruthy();
      expect(fetchMock).toHaveBeenCalledTimes(1);
    }
  );

  it("shows a not-found error on 404 without falling back to browser speech", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 404 }));

    render(
      <PracticeAudioPlayer
        trackId="track-404"
        audioUrl={null}
        title="Missing Track"
      />
    );

    const player = screen.getByTestId("practice-audio-player");
    await waitFor(() => {
      expect(player.getAttribute("data-audio-mode")).toBe("error");
    });

    expect(screen.getByText("Audio untuk track ini tidak ditemukan.")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("shows a server error on 500 and retries from Tier 1 when clicking reload", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));

    const { container } = render(
      <PracticeAudioPlayer
        trackId="track-500"
        audioUrl="/uploads/audio/transient.mp3"
        title="Transient Error Track"
      />
    );

    const player = screen.getByTestId("practice-audio-player");
    await waitFor(() => {
      expect(player.getAttribute("data-audio-mode")).toBe("file");
    });

    fireEvent.error(container.querySelector("audio")!);

    await waitFor(() => {
      expect(player.getAttribute("data-audio-mode")).toBe("error");
    });
    expect(
      screen.getByText("Gagal memuat audio dari server. Coba muat ulang halaman.")
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Coba Muat Ulang Audio" }));

    await waitFor(() => {
      expect(player.getAttribute("data-audio-mode")).toBe("file");
    });
  });

  it("falls back to browser speech on network error using unlockedTranscript", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    render(
      <PracticeAudioPlayer
        trackId="track-net"
        audioUrl={null}
        title="Offline Track"
        unlockedTranscript="Transcript already unlocked."
      />
    );

    const player = screen.getByTestId("practice-audio-player");
    await waitFor(() => {
      expect(player.getAttribute("data-audio-mode")).toBe("speech");
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
