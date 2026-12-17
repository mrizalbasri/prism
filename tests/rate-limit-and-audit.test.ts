import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  getCurrentUserFromRequest: vi.fn(),
  createAuditLog: vi.fn(),
  userUpdate: vi.fn(),
  systemSettingFindUnique: vi.fn(),
  systemSettingFindMany: vi.fn(),
  testAttemptFindFirst: vi.fn(),
  sectionAttemptFindFirst: vi.fn(),
  sectionAttemptFindUnique: vi.fn(),
  sectionAttemptUpdate: vi.fn(),
  writingResponseUpsert: vi.fn(),
  getFailFastRedis: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getCurrentUserFromRequest: mocks.getCurrentUserFromRequest,
  createAuditLog: mocks.createAuditLog,
}));

vi.mock("@/lib/queue", () => ({
  getFailFastRedis: mocks.getFailFastRedis,
}));

vi.mock("@/lib/prisma", () => {
  const client = {
    user: { update: mocks.userUpdate },
    systemSetting: {
      findUnique: mocks.systemSettingFindUnique,
      findMany: mocks.systemSettingFindMany,
    },
    testAttempt: { findFirst: mocks.testAttemptFindFirst },
    sectionAttempt: {
      findFirst: mocks.sectionAttemptFindFirst,
      findUnique: mocks.sectionAttemptFindUnique,
      update: mocks.sectionAttemptUpdate,
    },
    writingResponse: { upsert: mocks.writingResponseUpsert },
    $transaction: vi.fn(async (ops: Promise<unknown>[]) => Promise.all(ops)),
  };
  return { default: client, prisma: client };
});

import {
  clearRateLimit,
  consumeRateLimit,
  getClientIp,
  isRateLimited,
  recordRateLimitAttempt,
  resetInMemoryRateLimits,
} from "@/lib/rate-limit";
import { DEFAULT_TEACHER_TOKENS, getTeacherTokens } from "@/lib/settings";
import { POST as verifyTokenPost } from "@/app/api/student/verify-token/route";
import { POST as saveTestPost } from "@/app/api/test/save/route";

beforeEach(() => {
  vi.clearAllMocks();
  resetInMemoryRateLimits();
  mocks.getFailFastRedis.mockReturnValue(null);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("rate-limit utility", () => {
  it("ignores forged x-forwarded-for entries and honours TRUSTED_PROXY_COUNT", () => {
    const req = new NextRequest("http://localhost/api/auth/login", {
      headers: { "x-forwarded-for": " 1.2.3.4 , 203.0.113.10, 10.0.0.1 " },
    });
    expect(getClientIp(req)).toBe("10.0.0.1");
    vi.stubEnv("TRUSTED_PROXY_COUNT", "2");
    expect(getClientIp(req)).toBe("203.0.113.10");
  });

  it("blocks after maxAttempts and clears on success", async () => {
    for (let i = 0; i < 5; i++) {
      expect(await isRateLimited("test", "k1", 5)).toBe(false);
      await recordRateLimitAttempt("test", "k1", 60_000);
    }
    expect(await isRateLimited("test", "k1", 5)).toBe(true);

    await clearRateLimit("test", "k1");
    expect(await isRateLimited("test", "k1", 5)).toBe(false);
  });

  it("falls back to in-memory tracking when Redis throws", async () => {
    mocks.getFailFastRedis.mockReturnValue({
      eval: vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
      get: vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
      del: vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
    });

    const first = await consumeRateLimit("reg", "127.0.0.1", 1, 60_000);
    const second = await consumeRateLimit("reg", "127.0.0.1", 1, 60_000);
    expect(first.limited).toBe(false);
    expect(second.limited).toBe(true);
  });
});

describe("teacher token settings & verify-token hardening", () => {
  it("disables hardcoded default teacher tokens in production unless configured", async () => {
    mocks.systemSettingFindUnique.mockResolvedValue(null);

    vi.stubEnv("NODE_ENV", "development");
    expect(await getTeacherTokens()).toEqual(DEFAULT_TEACHER_TOKENS);

    vi.stubEnv("NODE_ENV", "production");
    expect(await getTeacherTokens()).toEqual([]);

    vi.stubEnv("TEACHER_TOKENS", "campus-2027, prism-vip");
    expect(await getTeacherTokens()).toEqual(["CAMPUS-2027", "PRISM-VIP"]);
  });

  it("rate limits repeated invalid token guesses and logs audit on valid unlock", async () => {
    mocks.getCurrentUserFromRequest.mockResolvedValue({
      id: "student-1",
      role: "STUDENT",
    });
    mocks.systemSettingFindUnique.mockResolvedValue({
      key: "teacher_tokens",
      value: JSON.stringify(["SECRET-TOKEN-99"]),
    });

    for (let i = 0; i < 5; i++) {
      const badReq = new NextRequest("http://localhost/api/student/verify-token", {
        method: "POST",
        headers: { "x-forwarded-for": "198.51.100.7" },
        body: JSON.stringify({ token: "WRONG" }),
      });
      const res = await verifyTokenPost(badReq);
      expect(res.status).toBe(400);
    }

    const blockedReq = new NextRequest("http://localhost/api/student/verify-token", {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.7" },
      body: JSON.stringify({ token: "SECRET-TOKEN-99" }),
    });
    const blockedRes = await verifyTokenPost(blockedReq);
    expect(blockedRes.status).toBe(429);
    expect(mocks.userUpdate).not.toHaveBeenCalled();

    resetInMemoryRateLimits();

    const validReq = new NextRequest("http://localhost/api/student/verify-token", {
      method: "POST",
      headers: { "x-forwarded-for": "198.51.100.8" },
      body: JSON.stringify({ token: " secret-token-99 " }),
    });
    const validRes = await verifyTokenPost(validReq);
    expect(validRes.status).toBe(200);
    expect(mocks.userUpdate).toHaveBeenCalledWith({
      where: { id: "student-1" },
      data: { hasModuleAccess: true },
    });
    expect(mocks.createAuditLog).toHaveBeenCalledWith(
      "student-1",
      "MODULE_ACCESS_UNLOCKED",
      "User",
      "student-1"
    );
  });
});

describe("/api/test/save audit log debouncing", () => {
  it("skips audit_logs writes on auto-save (isCompleted=false) and logs on section completion", async () => {
    mocks.getCurrentUserFromRequest.mockResolvedValue({
      id: "student-1",
      role: "STUDENT",
    });
    mocks.testAttemptFindFirst.mockResolvedValue({
      id: "attempt-1",
      userId: "student-1",
      status: "IN_PROGRESS",
    });
    mocks.sectionAttemptFindFirst.mockResolvedValue({
      id: "sec-writing",
      testAttemptId: "attempt-1",
      sectionType: "WRITING",
      status: "IN_PROGRESS",
      startTime: new Date(),
      endTime: null,
    });
    mocks.systemSettingFindMany.mockResolvedValue([]);
    mocks.sectionAttemptFindUnique.mockResolvedValue(null);

    const autoSaveReq = new NextRequest("http://localhost/api/test/save", {
      method: "POST",
      body: JSON.stringify({
        currentSection: "writing",
        writingResponse: "Draft essay paragraph...",
        isCompleted: false,
      }),
    });
    const autoSaveRes = await saveTestPost(autoSaveReq);
    expect(autoSaveRes.status).toBe(200);
    expect(mocks.writingResponseUpsert).toHaveBeenCalledTimes(1);
    expect(mocks.createAuditLog).not.toHaveBeenCalled();

    const completeReq = new NextRequest("http://localhost/api/test/save", {
      method: "POST",
      body: JSON.stringify({
        currentSection: "writing",
        writingResponse: "Final essay submission.",
        isCompleted: true,
      }),
    });
    const completeRes = await saveTestPost(completeReq);
    expect(completeRes.status).toBe(200);
    expect(mocks.createAuditLog).toHaveBeenCalledWith(
      "student-1",
      "ANSWERS_SAVED",
      "SectionAttempt",
      "sec-writing",
      { sectionType: "WRITING", isCompleted: true }
    );
  });
});
