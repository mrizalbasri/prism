export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { Prisma, ProficiencyLevel, ReadingCategory } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { PRACTICE_LEVELS, READING_CATEGORIES } from "@/lib/comprehension-practice";

export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);
    const levelParam = searchParams.get("level");
    const categoryParam = searchParams.get("category");

    const where: Prisma.ReadingPassageWhereInput = { isActive: true };
    if (levelParam && (PRACTICE_LEVELS as readonly string[]).includes(levelParam)) {
      where.level = levelParam as ProficiencyLevel;
    }
    if (categoryParam && (READING_CATEGORIES as readonly string[]).includes(categoryParam)) {
      where.category = categoryParam as ReadingCategory;
    }

    const passages = await prisma.readingPassage.findMany({
      where,
      orderBy: [{ level: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        level: true,
        estimatedMinutes: true,
        createdAt: true,
        _count: {
          select: { questions: true },
        },
      },
    });

    const passageIds = passages.map((p) => p.id);
    const userSessions =
      passageIds.length > 0
        ? await prisma.readingSession.findMany({
            where: {
              userId: user.id,
              passageId: { in: passageIds },
            },
            select: {
              passageId: true,
              score: true,
            },
          })
        : [];

    const statsMap = new Map<string, { count: number; bestScore: number }>();
    for (const s of userSessions) {
      const existing = statsMap.get(s.passageId);
      if (!existing) {
        statsMap.set(s.passageId, { count: 1, bestScore: s.score });
      } else {
        existing.count += 1;
        existing.bestScore = Math.max(existing.bestScore, s.score);
      }
    }

    return NextResponse.json(
      {
        passages: passages.map((p) => {
          const stat = statsMap.get(p.id);
          return {
            id: p.id,
            title: p.title,
            description: p.description,
            category: p.category,
            level: p.level,
            estimatedMinutes: p.estimatedMinutes,
            questionCount: p._count.questions,
            sessionCount: stat?.count ?? 0,
            bestScore: stat ? stat.bestScore : null,
          };
        }),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/reading/passages error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
