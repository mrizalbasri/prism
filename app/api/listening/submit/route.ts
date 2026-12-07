export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { createAuditLog, getCurrentUserFromRequest } from "@/lib/auth";
import {
  ComprehensionSubmissionError,
  gradeComprehensionSubmission,
  listeningSubmitSchema,
} from "@/lib/comprehension-practice";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (user.role !== "STUDENT" || !user.hasModuleAccess) {
      return NextResponse.json(
        { error: "Akses modul terkunci. Butuh token dosen." },
        { status: 403 }
      );
    }

    const rawBody = await request.json().catch(() => null);
    const parsed = listeningSubmitSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Payload tidak valid",
        },
        { status: 400 }
      );
    }

    const { trackId, answers, durationSec } = parsed.data;

    const track = await prisma.listeningTrack.findFirst({
      where: { id: trackId, isActive: true },
      include: {
        questions: {
          orderBy: { orderIndex: "asc" },
        },
      },
    });

    if (!track) {
      return NextResponse.json({ error: "Track audio tidak ditemukan" }, { status: 404 });
    }

    const graded = gradeComprehensionSubmission(track.questions, answers);

    const session = await prisma.$transaction(async (tx) => {
      const created = await tx.listeningSession.create({
        data: {
          userId: user.id,
          trackId: track.id,
          answers: answers as unknown as Prisma.InputJsonValue,
          reviewSnapshot: graded.reviewItems as unknown as Prisma.InputJsonValue,
          transcriptSnapshot: track.transcript,
          score: graded.score,
          correctCount: graded.correctCount,
          totalQuestions: graded.totalQuestions,
          durationSec,
        },
      });

      await tx.learningSession.create({
        data: {
          userId: user.id,
          sectionType: "listening",
          durationSec,
          completedAt: created.completedAt,
        },
      });

      return created;
    });

    await createAuditLog(user.id, "LISTENING_SUBMITTED", "ListeningSession", session.id, {
      trackId: track.id,
      score: graded.score,
      correctCount: graded.correctCount,
      totalQuestions: graded.totalQuestions,
    });

    return NextResponse.json(
      {
        session: {
          id: session.id,
          trackId: track.id,
          title: track.title,
          level: track.level,
          category: track.category,
          audioUrl: track.audioUrl,
          speakerVoice: track.speakerVoice,
          transcript: track.transcript,
          score: graded.score,
          correctCount: graded.correctCount,
          totalQuestions: graded.totalQuestions,
          durationSec: session.durationSec,
          completedAt: session.completedAt,
          reviewItems: graded.reviewItems,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ComprehensionSubmissionError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("POST /api/listening/submit error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
