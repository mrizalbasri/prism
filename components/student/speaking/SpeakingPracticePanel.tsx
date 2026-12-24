"use client";

import FeedbackBanner from "@/components/student/FeedbackBanner";
import type { SpeakingScenario } from "./types";
import { formatSpeakingTime } from "./useSpeakingSession";

type SpeakingPracticePanelProps = {
  scenario: SpeakingScenario;
  actionError: string | null;
  isSubmitting: boolean;
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number;
  isUploadingAudio: boolean;
  audioUrl: string | null;
  transcript: string;
  onTranscriptChange: (value: string) => void;
  onBack: () => void;
  onToggleRecording: () => void;
  onSubmit: () => void;
};

export default function SpeakingPracticePanel({
  scenario,
  actionError,
  isSubmitting,
  isRecording,
  isPaused,
  recordingTime,
  isUploadingAudio,
  audioUrl,
  transcript,
  onTranscriptChange,
  onBack,
  onToggleRecording,
  onSubmit,
}: SpeakingPracticePanelProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {actionError && (
        <FeedbackBanner tone="error" title="Pengiriman belum selesai">
          {actionError}
        </FeedbackBanner>
      )}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-550 hover:text-gray-900 dark:hover:text-white transition-colors font-inter text-sm font-semibold cursor-pointer"
      >
        <span className="material-symbols-outlined text-lg">arrow_back</span>
        Kembali ke Skenario
      </button>

      <div className="bg-red-50/50 dark:bg-red-500/5 border border-red-200/50 rounded-2xl p-6 space-y-4">
        <div className="flex items-start gap-4">
          <span className="material-symbols-outlined text-red-600 text-3xl p-2 rounded-xl bg-red-500/10">
            campaign
          </span>
          <div className="flex-1 space-y-1">
            <h2 className="font-hanken text-xl font-bold text-gray-900 dark:text-white">
              {scenario.title}
            </h2>
            <p className="font-inter text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
              {scenario.description}
            </p>
            <ul className="font-inter text-sm text-gray-500 dark:text-gray-400 leading-relaxed list-disc pl-5">
              {scenario.prompts.map((prompt) => (
                <li key={prompt}>{prompt}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-450 dark:text-gray-400 pt-3 border-t border-red-200/30">
          <span
            className={`px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
              scenario.level === "ADVANCED"
                ? "bg-green-50 text-green-600 dark:bg-green-500/10"
                : scenario.level === "INTERMEDIATE"
                  ? "bg-yellow-50 text-yellow-600 dark:bg-yellow-500/10"
                  : "bg-red-50 text-red-600 dark:bg-red-500/10"
            }`}
          >
            {scenario.level}
          </span>
        </div>
      </div>

      {isSubmitting ? (
        <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-8 shadow-sm flex flex-col items-center justify-center space-y-6 py-14 animate-fadeIn">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-red-100 dark:border-red-950" />
            <div className="absolute inset-0 rounded-full border-4 border-red-600 border-t-transparent animate-spin" />
            <div className="absolute inset-2 bg-red-50 dark:bg-red-500/10 rounded-full flex items-center justify-center animate-pulse">
              <span className="material-symbols-outlined text-3xl text-red-600 dark:text-red-400 animate-pulse">
                smart_toy
              </span>
            </div>
          </div>
          <div className="text-center space-y-2">
            <h3 className="font-hanken text-lg font-bold text-gray-900 dark:text-white">
              AI Sedang Mengevaluasi Suara Anda
            </h3>
            <p className="font-inter text-xs text-gray-450 dark:text-gray-550 max-w-xs mx-auto leading-relaxed">
              Sistem sedang menganalisis kefasihan lisan, pengucapan, tata bahasa, dan konteks jawaban Anda. Proses ini memerlukan beberapa saat.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-8 shadow-sm flex flex-col items-center justify-center space-y-8 py-14">
            <div className="relative">
              {isRecording && (
                <div className="absolute inset-0 bg-red-500/20 rounded-full animate-ping scale-150 -z-10"></div>
              )}
              <button
                onClick={onToggleRecording}
                className={`w-32 h-32 rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-105 cursor-pointer border-0 ${
                  isRecording && !isPaused
                    ? "bg-red-600 text-white shadow-red-500/30"
                    : isPaused
                      ? "bg-amber-500 text-white shadow-amber-500/30"
                      : "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 shadow-gray-200 dark:shadow-none"
                }`}
              >
                <span
                  className="material-symbols-outlined text-5xl"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {isRecording && !isPaused ? "pause" : isPaused ? "play_circle" : "mic"}
                </span>
              </button>
            </div>

            <div className="text-center space-y-2">
              <h3 className="font-hanken text-xl font-bold text-gray-900 dark:text-white">
                {isRecording && !isPaused
                  ? "Sedang Merekam Audio..."
                  : isPaused
                    ? "Rekaman Dijeda"
                    : "Mulai Rekam Suara"}
              </h3>

              {isRecording ? (
                <p className="font-mono text-3xl font-black text-red-600 dark:text-red-400">
                  {formatSpeakingTime(recordingTime)}
                </p>
              ) : (
                <div className="space-y-2 text-center">
                  <p className="font-inter text-sm text-gray-400 dark:text-gray-550 max-w-sm mx-auto leading-relaxed">
                    Klik tombol mikrofon di atas untuk berbicara. Setelah selesai berbicara, tekan kembali untuk berhenti.
                  </p>
                  {isUploadingAudio && (
                    <p className="text-xs text-blue-500 font-semibold animate-pulse">
                      Menyimpan rekaman suara Anda ke server...
                    </p>
                  )}
                  {audioUrl && !isRecording && (
                    <p className="text-xs text-green-600 dark:text-green-400 font-semibold">
                      Rekaman suara disimpan! Silakan periksa transkrip (opsional) lalu kirim.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="w-full max-w-xl pt-6 border-t border-gray-100 dark:border-gray-800 space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-hanken text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                  Transkrip Jawaban Lisan Anda
                </h4>
                <span className="text-[10px] text-gray-400 font-inter font-semibold">
                  (Diperlukan untuk penilaian AI)
                </span>
              </div>
              <textarea
                value={transcript}
                onChange={(e) => onTranscriptChange(e.target.value)}
                className="w-full min-h-[140px] p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-850 text-gray-900 dark:text-white text-sm font-inter focus:outline-none focus:ring-2 focus:ring-red-600/30 resize-none leading-relaxed"
                placeholder="Ketik transkrip dari apa yang Anda bicarakan di sini..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={onSubmit}
              disabled={isSubmitting || isUploadingAudio || (!transcript.trim() && !audioUrl)}
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-800 text-white font-hanken font-bold px-8 py-4 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer border-0"
            >
              <span className="material-symbols-outlined">send</span>
              {isUploadingAudio ? "Mengunggah rekaman..." : "Kirim Jawaban Speaking"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
