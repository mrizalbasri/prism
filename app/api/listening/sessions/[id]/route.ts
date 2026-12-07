export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUserFromRequest } from "@/lib/auth";
import type { ComprehensionReviewItem } from "@/lib/comprehension-practice";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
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

    const { id } = await context.params;
    const session = await prisma.listeningSession.findFirst({
      where: { id, userId: user.id },
      include: {
        track: {
          select: {
            title: true,
            level: true,
            category: true,
            audioUrl: true,
            speakerVoice: true,
            isActive: true,
          },
        },
      },
    });

    if (!session) {
      return NextResponse.json({ error: "Riwayat sesi tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json(
      {
        session: {
          id: session.id,
          trackId: session.trackId,
          title: session.track.title,
          level: session.track.level,
          category: session.track.category,
          isTrackActive: session.track.isActive,
          audioUrl: session.track.audioUrl,
          speakerVoice: session.track.speakerVoice,
          transcript: session.transcriptSnapshot,
          score: session.score,
          correctCount: session.correctCount,
          totalQuestions: session.totalQuestions,
          durationSec: session.durationSec,
          completedAt: session.completedAt,
          reviewItems: Array.isArray(session.reviewSnapshot)
            ? (session.reviewSnapshot as unknown as ComprehensionReviewItem[])
            : [],
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/listening/sessions/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
