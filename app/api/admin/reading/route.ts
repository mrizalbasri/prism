export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { Prisma, ProficiencyLevel, ReadingCategory } from "@prisma/client";
import prisma from "@/lib/prisma";
import { createAuditLog, getCurrentUserFromRequest } from "@/lib/auth";
import {
  PRACTICE_LEVELS,
  READING_CATEGORIES,
  readingPassageAdminSchema,
} from "@/lib/comprehension-practice";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim();
    const level = searchParams.get("level");
    const category = searchParams.get("category");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "15", 10) || 15));
    const skip = (page - 1) * limit;

    const where: Prisma.ReadingPassageWhereInput = { isActive: true };
    if (level && (PRACTICE_LEVELS as readonly string[]).includes(level)) {
      where.level = level as ProficiencyLevel;
    }
    if (category && (READING_CATEGORIES as readonly string[]).includes(category)) {
      where.category = category as ReadingCategory;
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const [total, passages] = await Promise.all([
      prisma.readingPassage.count({ where }),
      prisma.readingPassage.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
          },
          _count: {
            select: { sessions: true, questions: true },
          },
        },
      }),
    ]);

    return NextResponse.json(
      {
        passages,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/admin/reading error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
    const created = await prisma.readingPassage.create({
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
        isActive: true,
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
        questions: {
          orderBy: { orderIndex: "asc" },
        },
        _count: {
          select: { sessions: true, questions: true },
        },
      },
    });

    await createAuditLog(user.id, "READING_PASSAGE_CREATED", "ReadingPassage", created.id, {
      title: created.title,
      level: created.level,
      questionCount: created.questions.length,
    });

    return NextResponse.json({ passage: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/reading error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
