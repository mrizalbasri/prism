export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { createAuditLog, getCurrentUserFromRequest } from "@/lib/auth";
import { readingPassageAdminSchema } from "@/lib/comprehension-practice";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const passage = await prisma.readingPassage.findUnique({
      where: { id },
      include: {
        questions: { orderBy: { orderIndex: "asc" } },
        _count: { select: { sessions: true, questions: true } },
      },
    });

    if (!passage) {
      return NextResponse.json({ error: "Bacaan tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ passage }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/reading/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const existing = await prisma.readingPassage.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Bacaan tidak ditemukan" }, { status: 404 });
    }

    const rawBody = await request.json().catch(() => null);
    const parsed = readingPassageAdminSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Data bacaan tidak valid",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      await tx.readingQuestion.deleteMany({ where: { passageId: id } });
      return tx.readingPassage.update({
        where: { id },
        data: {
          title: data.title,
          description: data.description,
          category: data.category,
          level: data.level,
          passageText: data.passageText,
          estimatedMinutes: data.estimatedMinutes,
          keyVocabulary: data.keyVocabulary
            ? (data.keyVocabulary as unknown as Prisma.InputJsonValue)
            : Prisma.JsonNull,
          questions: {
            create: data.questions.map((q, index) => ({
              orderIndex: index,
              questionText: q.questionText,
              options: q.options,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              evidenceQuote: q.evidenceQuote || null,
              skillTag: q.skillTag || null,
            })),
          },
        },
        include: {
          questions: { orderBy: { orderIndex: "asc" } },
          _count: { select: { sessions: true, questions: true } },
        },
      });
    });

    await createAuditLog(user.id, "READING_PASSAGE_UPDATED", "ReadingPassage", id, {
      title: updated.title,
      questionCount: updated.questions.length,
    });

    return NextResponse.json({ passage: updated }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/admin/reading/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await context.params;
    const existing = await prisma.readingPassage.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Bacaan tidak ditemukan" }, { status: 404 });
    }

    await prisma.readingPassage.update({
      where: { id },
      data: { isActive: false },
    });

    await createAuditLog(user.id, "READING_PASSAGE_DELETED", "ReadingPassage", id, {
      title: existing.title,
    });

    return NextResponse.json({ message: "Bacaan berhasil dihapus" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/reading/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
