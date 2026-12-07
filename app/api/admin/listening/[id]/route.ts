export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createAuditLog, getCurrentUserFromRequest } from "@/lib/auth";
import { listeningTrackAdminSchema } from "@/lib/comprehension-practice";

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
    const track = await prisma.listeningTrack.findUnique({
      where: { id },
      include: {
        questions: { orderBy: { orderIndex: "asc" } },
        _count: { select: { sessions: true, questions: true } },
      },
    });

    if (!track) {
      return NextResponse.json({ error: "Track audio tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ track }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/listening/[id] error:", error);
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
    const existing = await prisma.listeningTrack.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Track audio tidak ditemukan" }, { status: 404 });
    }

    const rawBody = await request.json().catch(() => null);
    const parsed = listeningTrackAdminSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Data track audio tidak valid",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      await tx.listeningQuestion.deleteMany({ where: { trackId: id } });
      return tx.listeningTrack.update({
        where: { id },
        data: {
          title: data.title,
          description: data.description,
          category: data.category,
          level: data.level,
          audioUrl: data.audioUrl,
          transcript: data.transcript,
          speakerVoice: data.speakerVoice,
          estimatedMinutes: data.estimatedMinutes,
          questions: {
            create: data.questions.map((q, index) => ({
              orderIndex: index,
              questionText: q.questionText,
              options: q.options,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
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

    await createAuditLog(user.id, "LISTENING_TRACK_UPDATED", "ListeningTrack", id, {
      title: updated.title,
      hasAudioFile: Boolean(updated.audioUrl),
      questionCount: updated.questions.length,
    });

    return NextResponse.json({ track: updated }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/admin/listening/[id] error:", error);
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
    const existing = await prisma.listeningTrack.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Track audio tidak ditemukan" }, { status: 404 });
    }

    await prisma.listeningTrack.update({
      where: { id },
      data: { isActive: false },
    });

    await createAuditLog(user.id, "LISTENING_TRACK_DELETED", "ListeningTrack", id, {
      title: existing.title,
    });

    return NextResponse.json({ message: "Track audio berhasil dihapus" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/admin/listening/[id] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
