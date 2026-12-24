import { afterEach, beforeEach, expect, it, vi } from "vitest";

const audio = vi.hoisted(() => ({ mimeType: "audio/webm" }));
vi.mock("@/lib/scoring-audio", () => ({
  readScoringAudio: vi.fn(async () => ({ data: "YQ==", mimeType: audio.mimeType })),
}));

import { DEFAULT_GEMINI_MODEL } from "@/lib/ai-client";
import { scoreSpeakingWithAI } from "@/lib/scoring";

const scoreAudio = (transcript = "(Audio recording submitted)") =>
  scoreSpeakingWithAI(transcript, "Prompt", null, "/uploads/audio/test.webm");

const json = (body: object) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
const proxyReply = (content: string) => json({ choices: [{ message: { content } }] });

beforeEach(() => {
  audio.mimeType = "audio/webm";
  vi.stubEnv("GEMINI_BASE_URL", "http://proxy.invalid/v1");
  vi.stubEnv("GEMINI_API_KEY", "key");
  vi.stubEnv("GEMINI_SPEAKING_MODEL", "ag/audio-model");
  vi.stubEnv("MINIMAX_API_KEY", "");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it.each([
  ["audio/webm", "webm"],
  ["audio/mpeg", "mp3"],
  ["audio/mp4", "m4a"],
])("sends %s recordings through the proxy as %s", async (mimeType, format) => {
  audio.mimeType = mimeType;
  const fetcher = vi
    .fn()
    .mockResolvedValue(proxyReply('{"score":81,"pronunciationScore":77,"transcript":"I study"}'));
  vi.stubGlobal("fetch", fetcher);

  expect(await scoreAudio()).toEqual({
    score: 81,
    feedback: { pronunciationScore: 77, transcript: "I study" },
  });
  expect(fetcher).toHaveBeenCalledOnce();
  const [url, init] = fetcher.mock.calls[0];
  expect(url).toBe("http://proxy.invalid/v1/chat/completions");
  const body = JSON.parse(init.body);
  expect(body.model).toBe("ag/audio-model");
  expect(body.messages[0].content[1]).toEqual({
    type: "input_audio",
    input_audio: { data: "YQ==", format },
  });
});

it("rejects a score when the model did not hear the recording", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(proxyReply('{"score":70,"transcript":""}')));
  const error = (await scoreAudio().catch((e: Error) => e)) as Error;
  expect(error.cause).toMatchObject({ message: "Audio transcription missing" });
});

it("sends recordings directly to Google when no proxy is configured", async () => {
  vi.stubEnv("GEMINI_BASE_URL", "");
  vi.stubEnv("GEMINI_SPEAKING_MODEL", "");
  const text = '{"score":81,"transcript":"I study"}';
  const fetcher = vi
    .fn()
    .mockResolvedValue(json({ candidates: [{ content: { role: "model", parts: [{ text }] } }] }));
  vi.stubGlobal("fetch", fetcher);

  expect((await scoreAudio()).score).toBe(81);
  expect(String(fetcher.mock.calls[0][0])).toContain(
    `generativelanguage.googleapis.com/v1beta/models/${DEFAULT_GEMINI_MODEL}:generateContent`,
  );
});

it("scores the student's typed answer without pronunciation when the recording is silent", async () => {
  vi.stubEnv("MINIMAX_API_KEY", "key");
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(proxyReply('{"score":70,"transcript":""}'))
    .mockResolvedValueOnce(proxyReply('{"score":64,"pronunciationScore":90,"transcript":"invented"}'));
  vi.stubGlobal("fetch", fetcher);

  expect(await scoreAudio("I study English")).toEqual({ score: 64, feedback: {} });
  expect(JSON.parse(fetcher.mock.calls[1][1].body).messages[0].content).toContain("I study English");
});

it("keeps the proxy error as the cause of a failed score", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("no credentials", { status: 503 })));
  const error = (await scoreAudio().catch((e: Error) => e)) as Error;
  expect(error.cause).toMatchObject({ message: "Gemini Proxy failed: 503 - no credentials" });
});

it("rejects an empty proxy reply", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(proxyReply("")));
  await expect(scoreAudio()).rejects.toThrow("Penilaian AI gagal");
});

it("tries the default Google model once when the configured model fails", async () => {
  vi.stubEnv("GEMINI_BASE_URL", "");
  const text = '{"score":81,"transcript":"I study"}';
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response("{}", { status: 404 }))
    .mockResolvedValueOnce(json({ candidates: [{ content: { role: "model", parts: [{ text }] } }] }));
  vi.stubGlobal("fetch", fetcher);

  expect((await scoreAudio()).feedback.modelFallback).toEqual({
    requested: "ag/audio-model",
    used: DEFAULT_GEMINI_MODEL,
  });
});

it("does not repeat the same Google model after it fails", async () => {
  vi.stubEnv("GEMINI_BASE_URL", "");
  vi.stubEnv("GEMINI_SPEAKING_MODEL", "");
  const fetcher = vi.fn().mockResolvedValue(new Response("{}", { status: 404 }));
  vi.stubGlobal("fetch", fetcher);

  await expect(scoreAudio()).rejects.toThrow("Penilaian AI gagal");
  expect(fetcher).toHaveBeenCalledOnce();
});
