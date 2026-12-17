import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/scoring-audio", () => ({
  readScoringAudio: vi.fn(async () => ({ data: "YQ==", mimeType: "audio/webm" })),
}));

import { DEFAULT_GEMINI_MODEL, getGeminiAudioConfig } from "@/lib/gemini";
import { scoreSpeakingWithAI } from "@/lib/scoring";

const AUDIO_URL = "/uploads/audio/test.webm";
const scoreAudio = () =>
  scoreSpeakingWithAI("(Audio recording submitted)", "Prompt", null, AUDIO_URL);

function googleReply(text: string) {
  return new Response(
    JSON.stringify({ candidates: [{ content: { role: "model", parts: [{ text }] } }] }),
    { headers: { "content-type": "application/json" } },
  );
}

beforeEach(() => {
  vi.stubEnv("GEMINI_BASE_URL", "http://proxy.invalid/v1");
  vi.stubEnv("GEMINI_API_KEY", "proxy-key");
  vi.stubEnv("GEMINI_SPEAKING_MODEL", "gc/gemini-2.5-pro");
  vi.stubEnv("GEMINI_AUDIO_API_KEY", "google-key");
  vi.stubEnv("GEMINI_AUDIO_MODEL", "");
  vi.stubEnv("MINIMAX_API_KEY", "");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("audio scoring behind a text proxy", () => {
  it("sends the recording to Google with the audio key and a Google model name", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      googleReply('{"score":81,"pronunciationScore":77,"transcript":"I study English"}'),
    );
    vi.stubGlobal("fetch", fetcher);

    const result = await scoreAudio();

    expect(result).toEqual({
      score: 81,
      feedback: { pronunciationScore: 77, transcript: "I study English" },
    });
    const [url, init] = fetcher.mock.calls[0];
    expect(String(url)).toContain(
      `generativelanguage.googleapis.com/v1beta/models/${DEFAULT_GEMINI_MODEL}:generateContent`,
    );
    expect(new Headers(init.headers).get("x-goog-api-key")).toBe("google-key");
    expect(init.body).toContain("audio/webm");
  });

  it("never sends the proxy key to Google and reports the missing audio key", async () => {
    vi.stubEnv("GEMINI_AUDIO_API_KEY", "");
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);

    const error = await scoreAudio().catch((e: Error) => e);

    expect((error as Error).cause).toMatchObject({
      message: expect.stringContaining("GEMINI_AUDIO_API_KEY"),
    });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

it("reuses the Gemini key and speaking model when no proxy is configured", () => {
  vi.stubEnv("GEMINI_BASE_URL", "");
  vi.stubEnv("GEMINI_AUDIO_API_KEY", "");
  vi.stubEnv("GEMINI_SPEAKING_MODEL", "gemini-3.8-flash");
  expect(getGeminiAudioConfig()).toEqual({ apiKey: "proxy-key", model: "gemini-3.8-flash" });
});
