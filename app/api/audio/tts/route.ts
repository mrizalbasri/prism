import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { generateSpeechAudio } from "@/lib/ai-engine-client";
import { ALLOWED_TTS_VOICES } from "@/lib/audio-validation";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const TTS_RATE_LIMIT_NAMESPACE = "audio:tts";
const TTS_MAX_REQUESTS = 30;
const TTS_WINDOW_MS = 60 * 1000;

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const limitKey = `${user.id}:${getClientIp(request)}`;
    const rateCheck = await consumeRateLimit(
      TTS_RATE_LIMIT_NAMESPACE,
      limitKey,
      TTS_MAX_REQUESTS,
      TTS_WINDOW_MS
    );
    if (rateCheck.limited) {
      return NextResponse.json(
        { error: "Terlalu banyak permintaan sintesis audio. Coba lagi sebentar." },
        { status: 429 }
      );
    }

    const { searchParams } = new URL(request.url);
    const text = searchParams.get("text");
    const voice = searchParams.get("voice") || "en_US-lessac-medium";
    const speedParam = searchParams.get("speed");
    const speed = speedParam !== null ? Number(speedParam) : 1.0;

    if (!text || text.trim().length === 0) {
      return NextResponse.json(
        { error: "Query parameter 'text' is required" },
        { status: 400 }
      );
    }

    if (text.length > 2000) {
      return NextResponse.json(
        { error: "Text exceeds maximum allowed length of 2000 characters" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TTS_VOICES.has(voice)) {
      return NextResponse.json(
        { error: "Unsupported voice identifier" },
        { status: 400 }
      );
    }

    if (!Number.isFinite(speed) || speed < 0.5 || speed > 2.0) {
      return NextResponse.json(
        { error: "Speed must be a valid number between 0.5 and 2.0" },
        { status: 400 }
      );
    }

    const audioBuffer = await generateSpeechAudio(text, voice, speed);

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Disposition": "inline; filename=speech.wav",
        "Cache-Control": "private, max-age=86400",
      },
    });
  } catch (error: unknown) {
    console.error("Audio TTS generation error:", error);
    const message = error instanceof Error ? error.message : "Failed to synthesize audio";
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
