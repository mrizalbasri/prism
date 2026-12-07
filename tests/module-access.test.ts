import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
const mocks = vi.hoisted(() => ({ auth: vi.fn(), audit: vi.fn() }));
vi.mock("@/lib/auth", () => ({ getCurrentUserFromRequest: mocks.auth, createAuditLog: mocks.audit }));
import { POST as writing } from "@/app/api/writing/submit/route";
import { POST as speaking } from "@/app/api/speaking/submit/route";
import { POST as vocabulary, PATCH as endVocabulary } from "@/app/api/vocabulary/session/route";
import { POST as review, GET as reviewCards } from "@/app/api/vocabulary/review/route";
import { GET as writingHistory } from "@/app/api/writing/submissions/route";
import { GET as speakingHistory } from "@/app/api/speaking/sessions/route";
import { GET as cards } from "@/app/api/vocabulary/cards/route";
import { GET as prompts } from "@/app/api/writing/prompts/route";
import { GET as scenarios } from "@/app/api/speaking/scenarios/route";
import { GET as readingPassages } from "@/app/api/reading/passages/route";
import { GET as readingPassageDetail } from "@/app/api/reading/passages/[id]/route";
import { POST as readingSubmit } from "@/app/api/reading/submit/route";
import { GET as readingSessions } from "@/app/api/reading/sessions/route";
import { GET as readingSessionDetail } from "@/app/api/reading/sessions/[id]/route";
import { GET as listeningTracks } from "@/app/api/listening/tracks/route";
import { GET as listeningTrackDetail } from "@/app/api/listening/tracks/[id]/route";
import { GET as listeningAudio } from "@/app/api/listening/tracks/[id]/audio/route";
import { GET as listeningFallback } from "@/app/api/listening/tracks/[id]/tts-fallback/route";
import { POST as listeningSubmit } from "@/app/api/listening/submit/route";
import { GET as listeningSessions } from "@/app/api/listening/sessions/route";
import { GET as listeningSessionDetail } from "@/app/api/listening/sessions/[id]/route";
beforeEach(() => vi.clearAllMocks());
const dummyContext = { params: Promise.resolve({ id: "item-1" }) };
const allHandlers = [
  writing,
  speaking,
  vocabulary,
  endVocabulary,
  review,
  reviewCards,
  writingHistory,
  speakingHistory,
  cards,
  prompts,
  scenarios,
  readingPassages,
  (req: NextRequest) => readingPassageDetail(req, dummyContext),
  readingSubmit,
  readingSessions,
  (req: NextRequest) => readingSessionDetail(req, dummyContext),
  listeningTracks,
  (req: NextRequest) => listeningTrackDetail(req, dummyContext),
  (req: NextRequest) => listeningAudio(req, dummyContext),
  (req: NextRequest) => listeningFallback(req, dummyContext),
  listeningSubmit,
  listeningSessions,
  (req: NextRequest) => listeningSessionDetail(req, dummyContext),
];
describe("module submission access", () => {
  it.each(allHandlers)("rejects students without module access before any work", async handler => { mocks.auth.mockResolvedValue({ id: "student", role: "STUDENT", hasModuleAccess: false }); expect((await handler(new NextRequest("http://localhost", { method: "POST" }))).status).toBe(403); });
  it.each(allHandlers)("requires student role", async handler => { mocks.auth.mockResolvedValue({ id: "admin", role: "ADMIN", hasModuleAccess: true }); expect((await handler(new NextRequest("http://localhost", { method: "POST" }))).status).toBe(403); });
});
