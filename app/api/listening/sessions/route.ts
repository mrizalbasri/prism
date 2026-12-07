export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUserFromRequest } from "@/lib/auth";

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

    const sessions = await prisma.listeningSession.findMany({
      where: { userId: user.id },
      orderBy: { completedAt: "desc" },
      take: 50,
      select: {
        id: true,
        trackId: true,
        score: true,
        correctCount: true,
        totalQuestions: true,
        durationSec: true,
        completedAt: true,
        track: {
          select: {
            title: true,
            level: true,
            category: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        sessions: sessions.map((s) => ({
          id: s.id,
          itemId: s.trackId,
          title: s.track.title,
          level: s.track.level,
          category: s.track.category,
          score: s.score,
          correctCount: s.correctCount,
          totalQuestions: s.totalQuestions,
          durationSec: s.durationSec,
          completedAt: s.completedAt,
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/listening/sessions error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
