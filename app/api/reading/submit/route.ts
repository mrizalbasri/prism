export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { createAuditLog, getCurrentUserFromRequest } from "@/lib/auth";
import {
  ComprehensionSubmissionError,
  gradeComprehensionSubmission,
  readingSubmitSchema,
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
    const parsed = readingSubmitSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Payload tidak valid",
        },
        { status: 400 }
      );
    }

    const { passageId, answers, durationSec } = parsed.data;

    const passage = await prisma.readingPassage.findFirst({
      where: { id: passageId, isActive: true },
      include: {
        questions: {
          orderBy: { orderIndex: "asc" },
        },
      },
    });

    if (!passage) {
      return NextResponse.json({ error: "Bacaan tidak ditemukan" }, { status: 404 });
    }

    const graded = gradeComprehensionSubmission(passage.questions, answers);

    const session = await prisma.$transaction(async (tx) => {
      const created = await tx.readingSession.create({
        data: {
          userId: user.id,
          passageId: passage.id,
          answers: answers as unknown as Prisma.InputJsonValue,
          reviewSnapshot: graded.reviewItems as unknown as Prisma.InputJsonValue,
          passageTextSnapshot: passage.passageText,
          score: graded.score,
          correctCount: graded.correctCount,
          totalQuestions: graded.totalQuestions,
          durationSec,
        },
      });

      await tx.learningSession.create({
        data: {
          userId: user.id,
          sectionType: "reading",
          durationSec,
          completedAt: created.completedAt,
        },
      });

      return created;
    });

    await createAuditLog(user.id, "READING_SUBMITTED", "ReadingSession", session.id, {
      passageId: passage.id,
      score: graded.score,
      correctCount: graded.correctCount,
      totalQuestions: graded.totalQuestions,
    });

    return NextResponse.json(
      {
        session: {
          id: session.id,
          passageId: passage.id,
          title: passage.title,
          level: passage.level,
          category: passage.category,
          passageText: passage.passageText,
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
    console.error("POST /api/reading/submit error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
