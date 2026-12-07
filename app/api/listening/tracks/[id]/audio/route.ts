export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { generateSpeechAudio } from "@/lib/ai-engine-client";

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
        transcript: true,
        speakerVoice: true,
      },
    });

    if (!track) {
      return NextResponse.json({ error: "Track audio tidak ditemukan" }, { status: 404 });
    }

    try {
      const audioBuffer = await generateSpeechAudio(
        track.transcript,
        track.speakerVoice || "en_US-lessac-medium",
        1.0
      );

      return new NextResponse(audioBuffer, {
        status: 200,
        headers: {
          "Content-Type": "audio/wav",
          "Content-Disposition": `inline; filename=listening-${track.id}.wav`,
          "Cache-Control": "private, max-age=3600",
        },
      });
    } catch (ttsError) {
      console.warn("Listening Piper TTS unavailable, signaling browser fallback:", ttsError);
      return NextResponse.json(
        {
          error: "Layanan AI Engine TTS sedang tidak aktif",
          fallbackAvailable: true,
        },
        { status: 503 }
      );
    }
  } catch (error) {
    console.error("GET /api/listening/tracks/[id]/audio error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
