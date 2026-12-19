import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ role: "ADMIN" }));
vi.mock("@/lib/auth", () => ({ getCurrentUserFromRequest: vi.fn(async () => ({ id: "1", role: auth.role })) }));

import { POST } from "@/app/api/admin/questions/generate/route";
import { DEFAULT_GEMINI_MODEL } from "@/lib/ai-client";

const AUDIO_URL = "https://files.invalid/talk.mp3";
const questions = [{ questionText: "Q", options: ["a", "b", "c", "d"], correctAnswer: "a", explanation: "x" }];
const reply = JSON.stringify({ questions });

const json = (body: object) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
const proxyReply = () => json({ choices: [{ message: { content: reply } }] });
const audioFile = () => new Response("a", { headers: { "content-type": "audio/mpeg" } });

const generate = (body: object) =>
  POST(
    new NextRequest("http://localhost/api/admin/questions/generate", {
      method: "POST",
      body: JSON.stringify({ difficulty: "EASY", ...body }),
    }),
  );
const generateFromAudio = () =>
  generate({ sectionType: "LISTENING", listeningSourceType: "URL", promptInput: AUDIO_URL });

beforeEach(() => {
  auth.role = "ADMIN";
  vi.stubEnv("LLM_PROVIDER", "gemini");
  vi.stubEnv("GEMINI_API_KEY", "key");
  vi.stubEnv("GEMINI_BASE_URL", "http://proxy.invalid/v1");
  vi.stubEnv("GEMINI_WRITING_MODEL", "ag/text-model");
  vi.stubEnv("GEMINI_SPEAKING_MODEL", "ag/audio-model");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("sends the listening audio to the proxy with the speaking model", async () => {
  const fetcher = vi.fn().mockResolvedValueOnce(audioFile()).mockResolvedValueOnce(proxyReply());
  vi.stubGlobal("fetch", fetcher);

  const response = await generateFromAudio();
  expect(response.status).toBe(200);
  expect((await response.json()).questions[0]).toMatchObject({
    sectionType: "LISTENING",
    metadata: { generatedBy: "AI", audioUrl: AUDIO_URL },
  });
  const [url, init] = fetcher.mock.calls[1];
  expect(url).toBe("http://proxy.invalid/v1/chat/completions");
  const body = JSON.parse(init.body);
  expect(body.model).toBe("ag/audio-model");
  expect(body.messages[0].content[1]).toEqual({
    type: "input_audio",
    input_audio: { data: "YQ==", format: "mp3" },
  });
});

it("sends the listening audio to Google when no proxy is configured", async () => {
  vi.stubEnv("GEMINI_BASE_URL", "");
  vi.stubEnv("GEMINI_SPEAKING_MODEL", "");
  vi.stubEnv("GEMINI_WRITING_MODEL", "");
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(audioFile())
    .mockResolvedValueOnce(json({ candidates: [{ content: { role: "model", parts: [{ text: reply }] } }] }));
  vi.stubGlobal("fetch", fetcher);

  expect((await generateFromAudio()).status).toBe(200);
  expect(String(fetcher.mock.calls[1][0])).toContain(`/models/${DEFAULT_GEMINI_MODEL}:generateContent`);
});

it("reports a proxy failure instead of returning questions", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValueOnce(audioFile()).mockResolvedValueOnce(new Response("down", { status: 503 })),
  );
  const response = await generateFromAudio();
  expect(response.status).toBe(500);
  expect((await response.json()).error).toContain("Gemini Proxy failed: 503");
});

it("generates text questions through the proxy with the system instruction", async () => {
  const fetcher = vi.fn().mockResolvedValue(proxyReply());
  vi.stubGlobal("fetch", fetcher);

  expect((await generate({ sectionType: "GRAMMAR", promptInput: "Past tense" })).status).toBe(200);
  const body = JSON.parse(fetcher.mock.calls[0][1].body);
  expect(body).toMatchObject({ model: "ag/text-model", temperature: 0.2 });
  expect(body.messages.map((m: { role: string }) => m.role)).toEqual(["system", "user"]);
  expect(body.messages[1].content[0].text).toContain("Past tense");
});

it("refuses users who are not admins", async () => {
  auth.role = "STUDENT";
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  expect((await generateFromAudio()).status).toBe(403);
  expect(fetcher).not.toHaveBeenCalled();
});
