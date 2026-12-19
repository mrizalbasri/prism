// @vitest-environment happy-dom

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SpeakingTestRecorder from "@/components/student/SpeakingTestRecorder";

let recorder: MockMediaRecorder;
let recognition: MockSpeechRecognition;
let recordedMimeType: string;

class MockMediaRecorder {
  state = "inactive";
  mimeType = recordedMimeType;
  ondataavailable: ((event: { data: Blob }) => void) | null = null;
  onstop: (() => void) | null = null;

  constructor() {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    recorder = this;
  }
  start() {
    this.state = "recording";
  }
  stop() {
    this.state = "inactive";
    this.ondataavailable?.({ data: new Blob(["audio"]) });
    this.onstop?.();
  }
}

class MockSpeechRecognition {
  onresult: unknown = null;
  onerror: ((event: { error: string }) => void) | null = null;
  onend: (() => void) | null = null;
  start = vi.fn();
  stop = vi.fn();

  constructor() {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    recognition = this;
  }
}

describe("SpeakingTestRecorder", () => {
  const fetchMock = vi.fn();
  const onChange = vi.fn();
  const onUploadingChange = vi.fn();

  const recorderElement = (isTimeAlmostUp = false) => (
    <SpeakingTestRecorder
      text=""
      audioUrl={null}
      onChange={onChange}
      onUploadingChange={onUploadingChange}
      isTimeAlmostUp={isTimeAlmostUp}
    />
  );

  async function startRecording() {
    const view = render(recorderElement());
    fireEvent.click(screen.getByText("mic"));
    await screen.findByText("stop");
    await waitFor(() => expect(recorder?.state).toBe("recording"));
    return view;
  }

  beforeEach(() => {
    vi.clearAllMocks();
    recordedMimeType = "audio/webm;codecs=opus";
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(Response.json({ url: "/uploads/audio/a.webm" }));
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("MediaRecorder", MockMediaRecorder);
    Object.defineProperty(window, "SpeechRecognition", { configurable: true, value: MockSpeechRecognition });
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: vi.fn(async () => ({ getTracks: () => [{ stop: vi.fn() }] })) },
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("uploads the recording and reports its url", async () => {
    await startRecording();
    fireEvent.click(screen.getByText("stop"));

    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith("", "/uploads/audio/a.webm"));
    expect(onUploadingChange).toHaveBeenLastCalledWith(false);
  });

  it("tells the student when an upload fails and retries the same recording", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 500 }));
    await startRecording();
    fireEvent.click(screen.getByText("stop"));

    await screen.findByText(/Rekaman belum tersimpan/);
    fireEvent.click(screen.getByText("Unggah Ulang Rekaman"));

    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith("", "/uploads/audio/a.webm"));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(/Rekaman belum tersimpan/)).toBeNull();
  });

  it("labels Safari mp4 recordings as m4a so the server accepts them", async () => {
    recordedMimeType = "audio/mp4";
    await startRecording();
    fireEvent.click(screen.getByText("stop"));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const file = fetchMock.mock.calls[0][1].body.get("file") as File;
    expect(file.name).toBe("recording.m4a");
    expect(file.type).toBe("audio/mp4");
  });

  it("keeps recording when speech recognition ends or fails", async () => {
    await startRecording();
    act(() => {
      recognition.onerror?.({ error: "no-speech" });
      recognition.onend?.();
    });

    expect(screen.getByText("stop")).toBeTruthy();
    expect(recorder.state).toBe("recording");
    expect(recognition.start).toHaveBeenCalledTimes(2);

    act(() => {
      recognition.onerror?.({ error: "network" });
      recognition.onend?.();
    });
    expect(screen.getByText("stop")).toBeTruthy();
    expect(recognition.start).toHaveBeenCalledTimes(2);
  });

  it("blocks moving on from the moment recording starts", async () => {
    await startRecording();
    expect(onUploadingChange).toHaveBeenLastCalledWith(true);
  });

  it("stops and uploads before the section time runs out", async () => {
    const view = await startRecording();
    view.rerender(recorderElement(true));

    await waitFor(() => expect(onChange).toHaveBeenLastCalledWith("", "/uploads/audio/a.webm"));
    expect(recorder.state).toBe("inactive");
  });

  it("explains a denied microphone and lets the student move on", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(navigator.mediaDevices.getUserMedia).mockRejectedValueOnce(new Error("denied"));
    render(recorderElement());
    fireEvent.click(screen.getByText("mic"));

    await screen.findByText(/Gagal mengakses mikrofon/);
    expect(onUploadingChange).toHaveBeenLastCalledWith(false);
  });
});
