export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUserFromRequest } from "@/lib/auth";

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
        transcript: true,
        speakerVoice: true,
      },
    });

    if (!track) {
      return NextResponse.json({ error: "Track audio tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json(
      {
        text: track.transcript,
        voice: track.speakerVoice || "en_US-lessac-medium",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/listening/tracks/[id]/tts-fallback error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
