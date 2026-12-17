import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { SectionStatus, SectionType, TestAttemptStatus } from "@prisma/client";

const mocks = vi.hoisted(() => ({
  getCurrentUserFromRequest: vi.fn(),
  createAuditLog: vi.fn(),
  hashPassword: vi.fn(),
  generateSpeechAudio: vi.fn(),
  uploadAudio: vi.fn(),
  enqueueAIScoring: vi.fn(),
  runLocalScoring: vi.fn(),
  markScoringFailed: vi.fn(),
  after: vi.fn(),
  auditLogCreate: vi.fn(),
  testAttemptFindFirst: vi.fn(),
  testAttemptUpdateMany: vi.fn(),
  sectionAttemptUpdate: vi.fn(),
  systemSettingFindMany: vi.fn(),
  userFindUnique: vi.fn(),
  userUpdate: vi.fn(),
  writingFindMany: vi.fn(),
  writingUpdateMany: vi.fn(),
  speakingFindMany: vi.fn(),
  speakingUpdateMany: vi.fn(),
}));

vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  after: mocks.after,
}));

vi.mock("@/lib/auth", () => ({
  getCurrentUserFromRequest: mocks.getCurrentUserFromRequest,
  createAuditLog: mocks.createAuditLog,
  hashPassword: mocks.hashPassword,
}));

vi.mock("@/lib/ai-engine-client", () => ({
  generateSpeechAudio: mocks.generateSpeechAudio,
}));

vi.mock("@/lib/storage", () => ({
  uploadAudio: mocks.uploadAudio,
}));

vi.mock("@/lib/queue", () => ({
  getRedisConnection: () => null,
  enqueueAIScoring: mocks.enqueueAIScoring,
}));

vi.mock("@/lib/ai-scoring-processor", () => ({
  runLocalScoring: mocks.runLocalScoring,
  markScoringFailed: mocks.markScoringFailed,
}));

vi.mock("@/lib/prisma", () => {
  const client = {
    auditLog: { create: mocks.auditLogCreate },
    testAttempt: {
      findFirst: mocks.testAttemptFindFirst,
      updateMany: mocks.testAttemptUpdateMany,
    },
    sectionAttempt: {
      update: mocks.sectionAttemptUpdate,
    },
    systemSetting: {
      findMany: mocks.systemSettingFindMany,
    },
    user: {
      findUnique: mocks.userFindUnique,
      update: mocks.userUpdate,
    },
    writingSubmission: {
      findMany: mocks.writingFindMany,
      updateMany: mocks.writingUpdateMany,
    },
    speakingSession: {
      findMany: mocks.speakingFindMany,
      updateMany: mocks.speakingUpdateMany,
    },
  };
  return { default: client, prisma: client };
});

import { isValidAudioBuffer } from "@/lib/audio-validation";
import { parsePaginationParams } from "@/lib/pagination";
import { resetInMemoryRateLimits } from "@/lib/rate-limit";
import {
  isStaleProcessing,
  reclaimStaleProcessingJobs,
} from "@/lib/scoring-recovery";
import { GET as ttsGet } from "@/app/api/audio/tts/route";
import { POST as uploadPost } from "@/app/api/upload/route";
import { POST as logViolationPost } from "@/app/api/test/log-violation/route";
import { POST as submitTestPost } from "@/app/api/test/submit/route";
import { POST as updateUserPost } from "@/app/api/admin/users/update/route";

beforeEach(() => {
  vi.clearAllMocks();
  resetInMemoryRateLimits();
});

describe("audio magic-byte validation and TTS/upload hardening", () => {
  it("validates audio signatures accurately and rejects spoofed content", () => {
    expect(isValidAudioBuffer(Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x00]), ".webm")).toBe(true);
    expect(isValidAudioBuffer(Buffer.from("<html>not audio</html>"), ".webm")).toBe(false);
    expect(isValidAudioBuffer(Buffer.from("RIFF1234WAVEfmt "), ".wav")).toBe(true);
    expect(isValidAudioBuffer(Buffer.from("OggS\x00\x02"), ".ogg")).toBe(true);
    expect(isValidAudioBuffer(Buffer.from("ID3\x03\x00"), ".mp3")).toBe(true);
    expect(isValidAudioBuffer(Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70]), ".m4a")).toBe(true);
  });

  it("requires auth and validates voice/speed on GET /api/audio/tts", async () => {
    mocks.getCurrentUserFromRequest.mockResolvedValueOnce(null);
    const unauth = await ttsGet(new NextRequest("http://localhost/api/audio/tts?text=Hello"));
    expect(unauth.status).toBe(401);

    mocks.getCurrentUserFromRequest.mockResolvedValue({ id: "u1", role: "ADMIN" });

    const badVoice = await ttsGet(
      new NextRequest("http://localhost/api/audio/tts?text=Hello&voice=evil-voice")
    );
    expect(badVoice.status).toBe(400);

    const badSpeed = await ttsGet(
      new NextRequest("http://localhost/api/audio/tts?text=Hello&speed=9.5")
    );
    expect(badSpeed.status).toBe(400);

    mocks.generateSpeechAudio.mockResolvedValue(Buffer.from("RIFF1234WAVE"));
    const ok = await ttsGet(
      new NextRequest("http://localhost/api/audio/tts?text=Hello&voice=en_US-lessac-medium&speed=1.0")
    );
    expect(ok.status).toBe(200);
    expect(ok.headers.get("content-type")).toBe("audio/wav");
  });

  it("rejects spoofed audio payloads on POST /api/upload and accepts genuine WebM", async () => {
    mocks.getCurrentUserFromRequest.mockResolvedValue({ id: "student-1", role: "STUDENT" });

    const spoofForm = new FormData();
    spoofForm.append(
      "file",
      new File([new TextEncoder().encode("<script>alert(1)</script>")], "fake.webm", {
        type: "audio/webm",
      })
    );
    const spoofReq = new NextRequest("http://localhost/api/upload", {
      method: "POST",
      body: spoofForm,
    });
    const spoofRes = await uploadPost(spoofReq);
    expect(spoofRes.status).toBe(400);
    expect(mocks.uploadAudio).not.toHaveBeenCalled();

    mocks.uploadAudio.mockResolvedValue({ url: "/uploads/audio/ok.webm", provider: "local" });
    const validForm = new FormData();
    validForm.append(
      "file",
      new File([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x9f])], "voice.webm", {
        type: "audio/webm",
      })
    );
    const validReq = new NextRequest("http://localhost/api/upload", {
      method: "POST",
      body: validForm,
    });
    const validRes = await uploadPost(validReq);
    expect(validRes.status).toBe(200);
  });
});

describe("violation logger bounds and test submission timeout recovery", () => {
  it("normalizes invalid violation values and truncates oversized details", async () => {
    mocks.getCurrentUserFromRequest.mockResolvedValue({ id: "student-1", role: "STUDENT" });
    const req = new NextRequest("http://localhost/api/test/log-violation", {
      method: "POST",
      body: JSON.stringify({
        violationType: "ARBITRARY_INJECTED",
        section: "invalid-section",
        details: { warningCount: 2, blob: "x".repeat(1000) },
      }),
    });

    const res = await logViolationPost(req);
    expect(res.status).toBe(200);
    expect(mocks.createAuditLog).toHaveBeenCalledWith(
      "student-1",
      "TEST_VIOLATION_DETECTED",
      "TestAttempt",
      "student-1",
      expect.objectContaining({
        violationType: "TAB_SWITCH",
        section: "unknown",
        details: { truncated: true, warningCount: 2 },
      })
    );
  });

  it("finalizes placement exam cleanly even when a prior section timed out", async () => {
    mocks.getCurrentUserFromRequest.mockResolvedValue({ id: "student-1", role: "STUDENT" });
    mocks.systemSettingFindMany.mockResolvedValue([]);
    mocks.testAttemptFindFirst.mockResolvedValue({
      id: "attempt-1",
      userId: "student-1",
      status: TestAttemptStatus.IN_PROGRESS,
      sectionAttempts: [
        {
          id: "sec-vocab",
          sectionType: SectionType.VOCABULARY,
          status: SectionStatus.TIMED_OUT,
          startTime: new Date(Date.now() - 30 * 60 * 1000),
        },
        {
          id: "sec-speaking",
          sectionType: SectionType.SPEAKING,
          status: SectionStatus.IN_PROGRESS,
          startTime: new Date(Date.now() - 20 * 60 * 1000),
        },
      ],
    });
    mocks.testAttemptUpdateMany.mockResolvedValue({ count: 1 });
    mocks.enqueueAIScoring.mockResolvedValue(undefined);

    const res = await submitTestPost(
      new NextRequest("http://localhost/api/test/submit", { method: "POST" })
    );
    expect(res.status).toBe(200);
    expect(mocks.sectionAttemptUpdate).toHaveBeenCalledTimes(1);
    expect(mocks.sectionAttemptUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "sec-speaking" },
        data: expect.objectContaining({ status: SectionStatus.TIMED_OUT }),
      })
    );
    expect(mocks.enqueueAIScoring).toHaveBeenCalledTimes(1);
  });
});

describe("stale PROCESSING recovery, pagination clamping, and admin password reset", () => {
  it("reclaims stale processing jobs while respecting fresh retriedAt timestamps", async () => {
    const now = new Date("2026-12-09T12:00:00Z");
    const thirtyMinsAgo = new Date("2026-12-09T11:30:00Z");
    const twoMinsAgoIso = "2026-12-09T11:58:00.000Z";

    expect(isStaleProcessing(thirtyMinsAgo, null, now)).toBe(true);
    expect(isStaleProcessing(thirtyMinsAgo, { retriedAt: twoMinsAgoIso }, now)).toBe(false);

    mocks.testAttemptUpdateMany.mockResolvedValue({ count: 1 });
    mocks.writingFindMany.mockResolvedValue([
      { id: "w-stale", submittedAt: thirtyMinsAgo, aiFeedbackJson: null },
      { id: "w-fresh-retry", submittedAt: thirtyMinsAgo, aiFeedbackJson: { retriedAt: twoMinsAgoIso } },
    ]);
    mocks.speakingFindMany.mockResolvedValue([]);
    mocks.writingUpdateMany.mockResolvedValue({ count: 1 });

    const result = await reclaimStaleProcessingJobs(undefined, now);
    expect(result).toEqual({ tests: 1, writing: 1, speaking: 0 });
    expect(mocks.writingUpdateMany).toHaveBeenCalledWith({
      where: { id: { in: ["w-stale"] }, status: "PROCESSING" },
      data: { status: "FAILED" },
    });
  });

  it("clamps invalid pagination inputs safely", () => {
    expect(parsePaginationParams(new URLSearchParams("page=-2&limit=999999"), 15, 100)).toEqual({
      page: 1,
      limit: 100,
      skip: 0,
    });
    expect(parsePaginationParams(new URLSearchParams("page=abc&limit=0"), 15, 100)).toEqual({
      page: 1,
      limit: 15,
      skip: 0,
    });
    expect(parsePaginationParams(new URLSearchParams("page=3&limit=25"), 15, 100)).toEqual({
      page: 3,
      limit: 25,
      skip: 50,
    });
  });

  it("resets student password without exposing credentials in audit logs", async () => {
    mocks.getCurrentUserFromRequest.mockResolvedValue({ id: "admin-1", role: "ADMIN" });
    mocks.userFindUnique.mockResolvedValue({ id: "stu-1", role: "STUDENT" });

    const shortRes = await updateUserPost(
      new NextRequest("http://localhost/api/admin/users/update", {
        method: "POST",
        body: JSON.stringify({ userId: "stu-1", newPassword: "short" }),
      })
    );
    expect(shortRes.status).toBe(400);

    mocks.hashPassword.mockResolvedValue("$2a$12$hashed_value");
    mocks.userUpdate.mockResolvedValue({
      id: "stu-1",
      email: "stu@campus.ac.id",
      fullName: "Student One",
      role: "STUDENT",
      status: "ACTIVE",
      hasModuleAccess: true,
      allowRetake: false,
      cohort: "2025",
      major: "IT",
    });

    const okRes = await updateUserPost(
      new NextRequest("http://localhost/api/admin/users/update", {
        method: "POST",
        body: JSON.stringify({ userId: "stu-1", newPassword: "TempPassword!2026" }),
      })
    );
    expect(okRes.status).toBe(200);
    expect(mocks.userUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ passwordHash: "$2a$12$hashed_value" }),
      })
    );
    expect(mocks.createAuditLog).toHaveBeenCalledWith(
      "admin-1",
      "USER_PASSWORD_RESET",
      "User",
      "stu-1",
      { targetUserId: "stu-1", passwordReset: true }
    );
  });
});
