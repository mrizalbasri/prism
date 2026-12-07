import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  audit: vi.fn(),
  generateSpeechAudio: vi.fn(),
  prisma: {
    readingPassage: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    readingQuestion: {
      deleteMany: vi.fn(),
    },
    readingSession: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
    listeningTrack: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    listeningQuestion: {
      deleteMany: vi.fn(),
    },
    listeningSession: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      count: vi.fn(),
      create: vi.fn(),
    },
    learningSession: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
    vocabularyProgress: {
      count: vi.fn(),
    },
    writingSubmission: {
      count: vi.fn(),
    },
    speakingSession: {
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/lib/auth", () => ({
  getCurrentUserFromRequest: mocks.auth,
  createAuditLog: mocks.audit,
}));

vi.mock("@/lib/prisma", () => ({
  default: mocks.prisma,
}));

vi.mock("@/lib/ai-engine-client", () => ({
  generateSpeechAudio: mocks.generateSpeechAudio,
}));

import { GET as getReadingPassage } from "@/app/api/reading/passages/[id]/route";
import { POST as submitReading } from "@/app/api/reading/submit/route";
import { GET as getReadingSession } from "@/app/api/reading/sessions/[id]/route";
import { GET as getListeningTrack } from "@/app/api/listening/tracks/[id]/route";
import { GET as getListeningAudio } from "@/app/api/listening/tracks/[id]/audio/route";
import { GET as getListeningFallback } from "@/app/api/listening/tracks/[id]/tts-fallback/route";
import { POST as submitListening } from "@/app/api/listening/submit/route";
import { GET as getStudentStats } from "@/app/api/student/stats/route";
import { POST as adminCreateReading } from "@/app/api/admin/reading/route";
import {
  PUT as adminUpdateReading,
  DELETE as adminDeleteReading,
} from "@/app/api/admin/reading/[id]/route";
import { POST as adminCreateListening } from "@/app/api/admin/listening/route";
import { DELETE as adminDeleteListening } from "@/app/api/admin/listening/[id]/route";

const studentUser = { id: "stu-1", role: "STUDENT", hasModuleAccess: true };
const adminUser = { id: "adm-1", role: "ADMIN", hasModuleAccess: true };

describe("Reading & Listening Student + Admin APIs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.prisma.$transaction.mockImplementation(
      async (cb: (tx: typeof mocks.prisma) => Promise<unknown>) => cb(mocks.prisma)
    );
  });

  it("strips answer keys on GET /api/reading/passages/[id] and returns 404 when inactive/missing", async () => {
    mocks.auth.mockResolvedValue(studentUser);
    mocks.prisma.readingPassage.findFirst.mockResolvedValueOnce(null);

    const notFound = await getReadingPassage(
      new NextRequest("http://localhost/api/reading/passages/p-missing"),
      { params: Promise.resolve({ id: "p-missing" }) }
    );
    expect(notFound.status).toBe(404);

    mocks.prisma.readingPassage.findFirst.mockResolvedValueOnce({
      id: "p1",
      title: "Sample Reading",
      description: "Desc",
      category: "ACADEMIC",
      level: "BEGINNER",
      passageText: "Full passage text here...",
      estimatedMinutes: 4,
      keyVocabulary: [{ term: "sample", meaning: "contoh" }],
      questions: [
        {
          id: "q1",
          orderIndex: 0,
          questionText: "What is this?",
          options: ["A", "B"],
          skillTag: "Main Idea",
        },
      ],
    });

    const okRes = await getReadingPassage(
      new NextRequest("http://localhost/api/reading/passages/p1"),
      { params: Promise.resolve({ id: "p1" }) }
    );
    expect(okRes.status).toBe(200);
    const body = await okRes.json();
    expect(body.passage.questions[0]).not.toHaveProperty("correctAnswer");
    expect(body.passage.questions[0]).not.toHaveProperty("explanation");
  });

  it("grades Reading submit, records LearningSession & AuditLog atomically, and returns review", async () => {
    mocks.auth.mockResolvedValue(studentUser);
    mocks.prisma.readingPassage.findFirst.mockResolvedValue({
      id: "p1",
      title: "Sample Reading",
      category: "ACADEMIC",
      level: "BEGINNER",
      passageText: "Climate change is urgent.",
      questions: [
        {
          id: "q1",
          orderIndex: 0,
          questionText: "Main idea?",
          options: ["Urgent", "Not urgent"],
          correctAnswer: "Urgent",
          explanation: "Teks menyatakan mendesak.",
          evidenceQuote: "Climate change is urgent.",
          skillTag: "Main Idea",
        },
      ],
    });
    const completedAt = new Date("2026-12-07T01:00:00Z");
    mocks.prisma.readingSession.create.mockResolvedValue({
      id: "rs-1",
      durationSec: 42,
      completedAt,
    });
    mocks.prisma.learningSession.create.mockResolvedValue({ id: "ls-1" });

    const res = await submitReading(
      new NextRequest("http://localhost/api/reading/submit", {
        method: "POST",
        body: JSON.stringify({
          passageId: "p1",
          answers: { q1: "Urgent" },
          durationSec: 42,
        }),
      })
    );

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.session.score).toBe(100);
    expect(body.session.reviewItems[0].evidenceQuote).toBe("Climate change is urgent.");
    expect(mocks.prisma.learningSession.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ userId: "stu-1", sectionType: "reading" }),
      })
    );
    expect(mocks.audit).toHaveBeenCalledWith(
      "stu-1",
      "READING_SUBMITTED",
      "ReadingSession",
      "rs-1",
      expect.any(Object)
    );
  });

  it("enforces session ownership on GET /api/reading/sessions/[id]", async () => {
    mocks.auth.mockResolvedValue(studentUser);
    mocks.prisma.readingSession.findFirst.mockResolvedValue(null);

    const res = await getReadingSession(
      new NextRequest("http://localhost/api/reading/sessions/other-user-session"),
      { params: Promise.resolve({ id: "other-user-session" }) }
    );
    expect(res.status).toBe(404);
    expect(mocks.prisma.readingSession.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "other-user-session", userId: "stu-1" },
      })
    );
  });

  it("hides transcript pre-submit on GET /api/listening/tracks/[id] and unlocks it on POST submit", async () => {
    mocks.auth.mockResolvedValue(studentUser);
    mocks.prisma.listeningTrack.findFirst.mockResolvedValueOnce({
      id: "t1",
      title: "Library Tour",
      description: "Desc",
      category: "CAMPUS_ANNOUNCEMENT",
      level: "BEGINNER",
      audioUrl: null,
      speakerVoice: "en_US-lessac-medium",
      estimatedMinutes: 4,
      questions: [
        {
          id: "lq1",
          orderIndex: 0,
          questionText: "Where?",
          options: ["Lobby", "Gym"],
          skillTag: "Detail",
        },
      ],
    });

    const trackRes = await getListeningTrack(
      new NextRequest("http://localhost/api/listening/tracks/t1"),
      { params: Promise.resolve({ id: "t1" }) }
    );
    expect(trackRes.status).toBe(200);
    const trackBody = await trackRes.json();
    expect(trackBody.track).not.toHaveProperty("transcript");
    expect(trackBody.track.questions[0]).not.toHaveProperty("correctAnswer");

    mocks.prisma.listeningTrack.findFirst.mockResolvedValueOnce({
      id: "t1",
      title: "Library Tour",
      category: "CAMPUS_ANNOUNCEMENT",
      level: "BEGINNER",
      audioUrl: null,
      speakerVoice: "en_US-lessac-medium",
      transcript: "Tours begin at the main lobby desk.",
      questions: [
        {
          id: "lq1",
          orderIndex: 0,
          questionText: "Where?",
          options: ["Lobby", "Gym"],
          correctAnswer: "Lobby",
          explanation: "Di lobi utama.",
          skillTag: "Detail",
        },
      ],
    });
    mocks.prisma.listeningSession.create.mockResolvedValue({
      id: "lsess-1",
      durationSec: 55,
      completedAt: new Date("2026-12-07T01:05:00Z"),
    });
    mocks.prisma.learningSession.create.mockResolvedValue({ id: "ls-2" });

    const submitRes = await submitListening(
      new NextRequest("http://localhost/api/listening/submit", {
        method: "POST",
        body: JSON.stringify({
          trackId: "t1",
          answers: { lq1: "Lobby" },
          durationSec: 55,
        }),
      })
    );
    expect(submitRes.status).toBe(201);
    const submitBody = await submitRes.json();
    expect(submitBody.session.score).toBe(100);
    expect(submitBody.session.transcript).toBe("Tours begin at the main lobby desk.");
    expect(mocks.prisma.learningSession.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ userId: "stu-1", sectionType: "listening" }),
      })
    );
  });

  it("streams Piper WAV when AI Engine succeeds and signals 503 fallback when offline", async () => {
    mocks.auth.mockResolvedValue(studentUser);
    mocks.prisma.listeningTrack.findFirst.mockResolvedValue({
      id: "t1",
      transcript: "Hello welcome to campus.",
      speakerVoice: "en_US-lessac-medium",
    });

    const wav = new Uint8Array([82, 73, 70, 70]).buffer;
    mocks.generateSpeechAudio.mockResolvedValueOnce(wav);
    const okAudio = await getListeningAudio(
      new NextRequest("http://localhost/api/listening/tracks/t1/audio"),
      { params: Promise.resolve({ id: "t1" }) }
    );
    expect(okAudio.status).toBe(200);
    expect(okAudio.headers.get("Content-Type")).toBe("audio/wav");

    mocks.generateSpeechAudio.mockRejectedValueOnce(new Error("ECONNREFUSED"));
    const fallbackAudio = await getListeningAudio(
      new NextRequest("http://localhost/api/listening/tracks/t1/audio"),
      { params: Promise.resolve({ id: "t1" }) }
    );
    expect(fallbackAudio.status).toBe(503);
    const fallbackBody = await fallbackAudio.json();
    expect(fallbackBody.fallbackAvailable).toBe(true);

    const textRes = await getListeningFallback(
      new NextRequest("http://localhost/api/listening/tracks/t1/tts-fallback"),
      { params: Promise.resolve({ id: "t1" }) }
    );
    expect(textRes.status).toBe(200);
    expect((await textRes.json()).text).toBe("Hello welcome to campus.");
  });

  it("includes readingCount and listeningCount in GET /api/student/stats", async () => {
    mocks.auth.mockResolvedValue(studentUser);
    mocks.prisma.vocabularyProgress.count.mockResolvedValue(12);
    mocks.prisma.writingSubmission.count.mockResolvedValue(3);
    mocks.prisma.speakingSession.count.mockResolvedValue(2);
    mocks.prisma.readingSession.count.mockResolvedValue(4);
    mocks.prisma.listeningSession.count.mockResolvedValue(5);
    mocks.prisma.learningSession.findMany.mockResolvedValue([{ completedAt: new Date() }]);

    const res = await getStudentStats(new NextRequest("http://localhost/api/student/stats"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toEqual({
      vocabLearned: 12,
      writingCount: 3,
      speakingCount: 2,
      readingCount: 4,
      listeningCount: 5,
      streak: 1,
    });
  });

  it("protects Admin Reading & Listening CRUD routes and validates/soft-deletes properly", async () => {
    mocks.auth.mockResolvedValue(studentUser);
    const forbidden = await adminCreateReading(
      new NextRequest("http://localhost/api/admin/reading", {
        method: "POST",
        body: JSON.stringify({}),
      })
    );
    expect(forbidden.status).toBe(403);

    mocks.auth.mockResolvedValue(adminUser);
    const invalid = await adminCreateListening(
      new NextRequest("http://localhost/api/admin/listening", {
        method: "POST",
        body: JSON.stringify({ title: "Hi" }),
      })
    );
    expect(invalid.status).toBe(400);

    mocks.prisma.readingPassage.findUnique.mockResolvedValue({ id: "p1", title: "Old Title" });
    mocks.prisma.readingQuestion.deleteMany.mockResolvedValue({ count: 1 });
    mocks.prisma.readingPassage.update.mockResolvedValue({
      id: "p1",
      title: "Updated Reading",
      questions: [{ id: "nq1" }],
      _count: { sessions: 2, questions: 1 },
    });

    const updated = await adminUpdateReading(
      new NextRequest("http://localhost/api/admin/reading/p1", {
        method: "PUT",
        body: JSON.stringify({
          title: "Updated Reading",
          description: "Updated reading description",
          category: "SCIENCE",
          level: "INTERMEDIATE",
          passageText: "A sufficiently long academic passage for automated route testing.",
          estimatedMinutes: 5,
          questions: [
            {
              questionText: "What is tested here?",
              options: ["Route update", "Nothing"],
              correctAnswer: "Route update",
              explanation: "Menguji pembaruan paket bacaan.",
            },
          ],
        }),
      }),
      { params: Promise.resolve({ id: "p1" }) }
    );
    expect(updated.status).toBe(200);
    expect(mocks.audit).toHaveBeenCalledWith(
      "adm-1",
      "READING_PASSAGE_UPDATED",
      "ReadingPassage",
      "p1",
      expect.any(Object)
    );

    const delReading = await adminDeleteReading(
      new NextRequest("http://localhost/api/admin/reading/p1", { method: "DELETE" }),
      { params: Promise.resolve({ id: "p1" }) }
    );
    expect(delReading.status).toBe(200);
    expect(mocks.prisma.readingPassage.update).toHaveBeenLastCalledWith({
      where: { id: "p1" },
      data: { isActive: false },
    });

    mocks.prisma.listeningTrack.findUnique.mockResolvedValue({ id: "t1", title: "Track 1" });
    mocks.prisma.listeningTrack.update.mockResolvedValue({ id: "t1", isActive: false });
    const delListening = await adminDeleteListening(
      new NextRequest("http://localhost/api/admin/listening/t1", { method: "DELETE" }),
      { params: Promise.resolve({ id: "t1" }) }
    );
    expect(delListening.status).toBe(200);
    expect(mocks.prisma.listeningTrack.update).toHaveBeenCalledWith({
      where: { id: "t1" },
      data: { isActive: false },
    });
  });
});
