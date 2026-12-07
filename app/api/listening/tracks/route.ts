export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { ListeningCategory, Prisma, ProficiencyLevel } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { LISTENING_CATEGORIES, PRACTICE_LEVELS } from "@/lib/comprehension-practice";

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

    const where: Prisma.ListeningTrackWhereInput = { isActive: true };
    if (levelParam && (PRACTICE_LEVELS as readonly string[]).includes(levelParam)) {
      where.level = levelParam as ProficiencyLevel;
    }
    if (categoryParam && (LISTENING_CATEGORIES as readonly string[]).includes(categoryParam)) {
      where.category = categoryParam as ListeningCategory;
    }

    const tracks = await prisma.listeningTrack.findMany({
      where,
      orderBy: [{ level: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        level: true,
        audioUrl: true,
        speakerVoice: true,
        estimatedMinutes: true,
        createdAt: true,
        _count: {
          select: { questions: true },
        },
      },
    });

    const trackIds = tracks.map((t) => t.id);
    const userSessions =
      trackIds.length > 0
        ? await prisma.listeningSession.findMany({
            where: {
              userId: user.id,
              trackId: { in: trackIds },
            },
            select: {
              trackId: true,
              score: true,
            },
          })
        : [];

    const statsMap = new Map<string, { count: number; bestScore: number }>();
    for (const s of userSessions) {
      const existing = statsMap.get(s.trackId);
      if (!existing) {
        statsMap.set(s.trackId, { count: 1, bestScore: s.score });
      } else {
        existing.count += 1;
        existing.bestScore = Math.max(existing.bestScore, s.score);
      }
    }

    return NextResponse.json(
      {
        tracks: tracks.map((t) => {
          const stat = statsMap.get(t.id);
          return {
            id: t.id,
            title: t.title,
            description: t.description,
            category: t.category,
            level: t.level,
            hasAudioFile: Boolean(t.audioUrl),
            speakerVoice: t.speakerVoice,
            estimatedMinutes: t.estimatedMinutes,
            questionCount: t._count.questions,
            sessionCount: stat?.count ?? 0,
            bestScore: stat ? stat.bestScore : null,
          };
        }),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/listening/tracks error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
