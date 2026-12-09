"use client";

import { useEffect, useRef, useState } from "react";

type AudioSourceMode = "loading" | "file" | "piper" | "speech" | "error";

interface PracticeAudioPlayerProps {
  trackId: string;
  audioUrl: string | null;
  title: string;
  unlockedTranscript?: string | null;
}

const SPEEDS = [0.75, 1, 1.25] as const;

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const mins = Math.floor(sec / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(sec % 60)
    .toString()
    .padStart(2, "0");
  return `${mins}:${secs}`;
}

export function PracticeAudioPlayer({
  trackId,
  audioUrl,
  title,
  unlockedTranscript,
}: PracticeAudioPlayerProps) {
  const [mode, setMode] = useState<AudioSourceMode>("loading");
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [speechText, setSpeechText] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isSpeechPaused, setIsSpeechPaused] = useState(false);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const blobUrlRef = useRef<string | null>(null);
  const loadGenRef = useRef(0);
  const failedFileUrlRef = useRef<string | null>(null);
  const unlockedTranscriptRef = useRef(unlockedTranscript);

  useEffect(() => {
    unlockedTranscriptRef.current = unlockedTranscript;
  }, [unlockedTranscript]);

  useEffect(() => {
    loadGenRef.current += 1;
    const gen = loadGenRef.current;
    const controller = new AbortController();

    const cleanupMedia = () => {
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };

    cleanupMedia();

    async function resolveSource() {
      setMode("loading");
      setErrorMessage(null);
      setResolvedUrl(null);
      setSpeechText(null);
      setIsPlaying(false);
      setIsSpeechPaused(false);
      setCurrentTime(0);
      setDuration(0);

      // Tier 1: Direct stored audioUrl
      if (audioUrl && failedFileUrlRef.current !== audioUrl) {
        if (loadGenRef.current !== gen) return;
        setResolvedUrl(audioUrl);
        setMode("file");
        return;
      }

      // Tier 2: Authenticated Piper TTS audio stream
      try {
        const res = await fetch(`/api/listening/tracks/${trackId}/audio`, {
          signal: controller.signal,
        });
        if (loadGenRef.current !== gen) return;

        if (res.ok) {
          const blob = await res.blob();
          if (loadGenRef.current !== gen) return;
          const objectUrl = URL.createObjectURL(blob);
          blobUrlRef.current = objectUrl;
          setResolvedUrl(objectUrl);
          setMode("piper");
          return;
        }

        // Only a Piper outage (503) falls back to browser speech. Auth,
        // not-found, or unexpected server errors are real failures and must not be masked.
        if (res.status !== 503) {
          setMode("error");
          setErrorMessage(
            res.status === 401 || res.status === 403
              ? "Sesi atau akses modul tidak valid. Muat ulang halaman atau login kembali."
              : res.status === 404
              ? "Audio untuk track ini tidak ditemukan."
              : "Gagal memuat audio dari server. Coba muat ulang halaman."
          );
          return;
        }
      } catch (err) {
        if (controller.signal.aborted || loadGenRef.current !== gen) return;
        console.warn("Piper audio fetch fell back to browser speech:", err);
      }

      // Tier 3: Browser Web Speech API fallback
      const canUseSpeech =
        typeof window !== "undefined" &&
        "speechSynthesis" in window &&
        typeof SpeechSynthesisUtterance !== "undefined";

      if (canUseSpeech) {
        const knownTranscript = unlockedTranscriptRef.current;
        if (knownTranscript) {
          if (loadGenRef.current !== gen) return;
          setSpeechText(knownTranscript);
          setMode("speech");
          return;
        }

        try {
          const fallbackRes = await fetch(`/api/listening/tracks/${trackId}/tts-fallback`, {
            signal: controller.signal,
          });
          if (loadGenRef.current !== gen) return;

          if (fallbackRes.ok) {
            const data = await fallbackRes.json();
            if (loadGenRef.current !== gen) return;
            if (typeof data.text === "string" && data.text.trim().length > 0) {
              setSpeechText(data.text);
              setMode("speech");
              return;
            }
          }
        } catch {
          if (controller.signal.aborted || loadGenRef.current !== gen) return;
        }
      }

      if (loadGenRef.current !== gen) return;
      setMode("error");
      setErrorMessage(
        "Audio tidak dapat dimuat saat ini (AI Engine TTS offline dan suara browser tidak tersedia)."
      );
    }

    void resolveSource();

    return () => {
      controller.abort();
      cleanupMedia();
    };
  }, [trackId, audioUrl, reloadNonce]);

  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.playbackRate = speed;
    }
  }, [speed, resolvedUrl]);

  const startBrowserSpeech = (rate: number) => {
    if (
      !speechText ||
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = "en-US";
    utterance.rate = rate;
    utterance.onend = () => {
      setIsPlaying(false);
      setIsSpeechPaused(false);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      setIsSpeechPaused(false);
    };
    setIsPlaying(true);
    setIsSpeechPaused(false);
    window.speechSynthesis.speak(utterance);
  };

  const handleTogglePlay = async () => {
    if (mode === "file" || mode === "piper") {
      const el = audioElRef.current;
      if (!el) return;
      if (isPlaying) {
        el.pause();
        setIsPlaying(false);
      } else {
        try {
          el.playbackRate = speed;
          await el.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
      return;
    }

    if (mode === "speech" && typeof window !== "undefined" && "speechSynthesis" in window) {
      if (isPlaying && !isSpeechPaused) {
        window.speechSynthesis.pause();
        setIsPlaying(false);
        setIsSpeechPaused(true);
      } else if (isSpeechPaused) {
        window.speechSynthesis.resume();
        setIsPlaying(true);
        setIsSpeechPaused(false);
      } else {
        startBrowserSpeech(speed);
      }
    }
  };

  const handleRestart = async () => {
    if (mode === "file" || mode === "piper") {
      const el = audioElRef.current;
      if (!el) return;
      el.currentTime = 0;
      setCurrentTime(0);
      try {
        el.playbackRate = speed;
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
      return;
    }

    if (mode === "speech") {
      startBrowserSpeech(speed);
    }
  };

  const handleSpeedChange = (nextSpeed: (typeof SPEEDS)[number]) => {
    setSpeed(nextSpeed);
    if (mode === "file" || mode === "piper") {
      if (audioElRef.current) {
        audioElRef.current.playbackRate = nextSpeed;
      }
    } else if (mode === "speech" && (isPlaying || isSpeechPaused)) {
      startBrowserSpeech(nextSpeed);
    }
  };

  const modeBadge =
    mode === "file"
      ? "Audio Rekaman"
      : mode === "piper"
      ? "Piper AI Audio"
      : mode === "speech"
      ? "Mode Suara Browser"
      : mode === "loading"
      ? "Menyiapkan Audio..."
      : "Audio Gagal Dimuat";

  return (
    <div
      data-testid="practice-audio-player"
      data-audio-mode={mode}
      className="bg-slate-900 dark:bg-gray-900 rounded-3xl p-6 shadow-xl text-white border border-slate-700/40 space-y-4"
    >
      {resolvedUrl && (mode === "file" || mode === "piper") && (
        <audio
          ref={audioElRef}
          src={resolvedUrl}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onEnded={() => setIsPlaying(false)}
          onError={() => {
            if (mode === "file") {
              // Recorded file is broken: retry through Piper, then browser speech.
              failedFileUrlRef.current = audioUrl;
              setReloadNonce((n) => n + 1);
            }
          }}
        />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30 flex-shrink-0">
            <span className="material-symbols-outlined text-2xl">
              {isPlaying ? "graphic_eq" : "headphones"}
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-hanken font-bold text-sm md:text-base text-white truncate">
                {title}
              </h3>
              <span
                data-testid="audio-mode-badge"
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                  mode === "speech"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    : mode === "error"
                    ? "bg-red-500/20 text-red-300 border border-red-500/30"
                    : "bg-teal-500/20 text-teal-300 border border-teal-500/30"
                }`}
              >
                {modeBadge}
              </span>
            </div>
            <p className="font-inter text-xs text-slate-400 mt-0.5">
              Mode latihan mandiri — kamu bebas memutar ulang dan mengatur kecepatan suara.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 self-start sm:self-center">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleSpeedChange(s)}
              disabled={mode === "loading" || mode === "error"}
              className={`px-2.5 py-1 rounded-lg font-mono text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 ${
                speed === s
                  ? "bg-teal-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {mode === "error" ? (
        <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="font-inter text-xs text-red-200">{errorMessage}</p>
          <button
            type="button"
            onClick={() => {
              failedFileUrlRef.current = null;
              setReloadNonce((n) => n + 1);
            }}
            className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-bold transition-colors cursor-pointer self-start sm:self-center"
          >
            Coba Muat Ulang Audio
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => void handleTogglePlay()}
            disabled={mode === "loading"}
            aria-label={isPlaying ? "Jeda audio" : "Putar audio"}
            className="w-12 h-12 rounded-full bg-teal-500 hover:bg-teal-400 text-slate-950 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 flex-shrink-0"
          >
            {mode === "loading" ? (
              <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <span className="material-symbols-outlined text-2xl">
                {isPlaying ? "pause" : "play_arrow"}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleRestart()}
            disabled={mode === "loading"}
            aria-label="Putar dari awal"
            title="Putar dari awal"
            className="w-10 h-10 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 flex-shrink-0"
          >
            <span className="material-symbols-outlined text-xl">replay</span>
          </button>

          {mode === "speech" ? (
            <div className="flex-1 text-xs font-inter text-slate-300">
              {isPlaying
                ? "Sedang membacakan audio lewat suara browser..."
                : isSpeechPaused
                ? "Audio dijeda — klik Play untuk melanjutkan."
                : "Siap diputar dengan suara browser (kecepatan " + speed + "x)."}
            </div>
          ) : (
            <div className="flex-1 space-y-1">
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={currentTime}
                disabled={mode === "loading" || duration === 0}
                onChange={(e) => {
                  const next = parseFloat(e.target.value);
                  setCurrentTime(next);
                  if (audioElRef.current) {
                    audioElRef.current.currentTime = next;
                  }
                }}
                aria-label="Posisi audio"
                className="w-full accent-teal-400 cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>{formatSeconds(currentTime)}</span>
                <span>{formatSeconds(duration)}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
