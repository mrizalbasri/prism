import { afterEach, beforeEach, expect, it, vi } from "vitest";

// Uses the real Redis client against a closed port: the original bug was commands that never settle,
// which a mocked rejection cannot reproduce.
beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("REDIS_URL", "redis://127.0.0.1:1");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(async () => {
  const { getFailFastRedis, getRedisConnection } = await import("@/lib/queue");
  getFailFastRedis()?.disconnect();
  getRedisConnection()?.disconnect();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

it("keeps rate limiting in memory while Redis is down", async () => {
  const { consumeRateLimit } = await import("@/lib/rate-limit");
  expect((await consumeRateLimit("t", "k", 1, 60_000)).limited).toBe(false);

  const startedAt = Date.now();
  expect((await consumeRateLimit("t", "k", 1, 60_000)).limited).toBe(true);
  expect(Date.now() - startedAt).toBeLessThan(200);
});

it("scores in-process while Redis is down", async () => {
  const { enqueueAIScoring } = await import("@/lib/queue");
  const fallback = vi.fn().mockResolvedValue(undefined);
  await enqueueAIScoring({ type: "TEST_SCORING", testAttemptId: "t1" }, fallback);
  expect(fallback).toHaveBeenCalledOnce();
});
