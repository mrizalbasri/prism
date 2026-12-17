import { describe, expect, it, vi } from "vitest";
import {
  createRecordingSession,
  ensureStoppingPromise,
  formatSpeakingTime,
  getSpeechRecognitionErrorMessage,
  isInvalidStateError,
  mapSpeakingSessions,
  resolveSessionStopping,
  teardownRecordingSession,
} from "@/components/student/speaking/speakingSessionUtils";

describe("speakingSessionUtils", () => {
  it("formats elapsed speaking seconds as MM:SS", () => {
    expect(formatSpeakingTime(0)).toBe("00:00");
    expect(formatSpeakingTime(65)).toBe("01:05");
    expect(formatSpeakingTime(612)).toBe("10:12");
  });

  it("maps valid raw speaking sessions and skips incomplete rows", () => {
    const mapped = mapSpeakingSessions([
      {
        id: "sess-1",
        overallScore: 84,
        completedAt: "2026-12-09T10:00:00Z",
        scenario: {
          title: "Academic Discussion",
        },
      },
      {
        id: "incomplete-no-scenario",
        completedAt: "2026-12-09T10:00:00Z",
      },
    ]);

    expect(mapped).toHaveLength(1);
    expect(mapped[0]).toMatchObject({
      id: "sess-1",
      score: 84,
      submittedAt: "2026-12-09T10:00:00Z",
    });
  });

  it("maps browser speech recognition error codes to clear Indonesian messages", () => {
    expect(getSpeechRecognitionErrorMessage("not-allowed")).toContain("mikrofon ditolak");
    expect(getSpeechRecognitionErrorMessage("network")).toContain("network");
    expect(isInvalidStateError({ name: "InvalidStateError" })).toBe(true);
    expect(isInvalidStateError(new Error("Other"))).toBe(false);
  });

  it("coordinates stopping promises and cleanly tears down active sessions", async () => {
    const session = createRecordingSession(1);
    const stopTrack = vi.fn();
    const abortRecognition = vi.fn();
    const stopRecorder = vi.fn();

    session.stream = { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream;
    session.recognitionState = "active";
    session.recognition = {
      continuous: true,
      interimResults: true,
      lang: "en-US",
      start: vi.fn(),
      stop: vi.fn(),
      abort: abortRecognition,
      onresult: vi.fn(),
      onerror: vi.fn(),
      onend: vi.fn(),
    };
    session.recorder = {
      state: "recording",
      stop: stopRecorder,
      ondataavailable: vi.fn(),
      onstop: vi.fn(),
      onerror: vi.fn(),
    } as unknown as MediaRecorder;

    const stopping = ensureStoppingPromise(session);
    resolveSessionStopping(session);
    await expect(stopping).resolves.toBeUndefined();

    teardownRecordingSession(session);
    expect(session.discarded).toBe(true);
    expect(abortRecognition).toHaveBeenCalledTimes(1);
    expect(stopRecorder).toHaveBeenCalledTimes(1);
    expect(stopTrack).toHaveBeenCalledTimes(1);
    expect(session.stream).toBeNull();
  });
});
