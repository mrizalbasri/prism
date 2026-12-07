export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { stripListeningQuestionAnswers } from "@/lib/comprehension-practice";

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
    const track = await prisma.listeningTrack.findFirst({
      where: { id, isActive: true },
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        level: true,
        audioUrl: true,
        speakerVoice: true,
        estimatedMinutes: true,
        questions: {
          orderBy: { orderIndex: "asc" },
          select: {
            id: true,
            orderIndex: true,
            questionText: true,
            options: true,
            skillTag: true,
          },
        },
      },
    });

    if (!track) {
      return NextResponse.json({ error: "Track audio tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json(
      {
        track: {
          id: track.id,
          title: track.title,
          description: track.description,
          category: track.category,
          level: track.level,
          audioUrl: track.audioUrl,
          hasAudioFile: Boolean(track.audioUrl),
          speakerVoice: track.speakerVoice,
          estimatedMinutes: track.estimatedMinutes,
          questions: stripListeningQuestionAnswers(track.questions),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/listening/tracks/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
