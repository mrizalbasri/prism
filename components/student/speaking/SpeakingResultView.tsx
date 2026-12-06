"use client";

import SpeakingFeedback from "./SpeakingFeedback";
import type { Session } from "./types";

type SpeakingResultViewProps = {
  result: Session;
  onRetry: () => void;
  onBackToScenarios: () => void;
};

export default function SpeakingResultView({
  result,
  onRetry,
  onBackToScenarios,
}: SpeakingResultViewProps) {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
      <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-8 md:p-12 shadow-xl space-y-8 text-center">
        <div className="space-y-4">
          <span
            className="material-symbols-outlined text-6xl text-red-600 animate-pulse"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            grade
          </span>
          <h2 className="font-hanken text-3xl font-extrabold text-gray-950 dark:text-white">
            Hasil Penilaian Speaking
          </h2>
          <div className="inline-flex items-center gap-3 bg-red-50 dark:bg-red-500/10 px-6 py-3 rounded-full border border-red-200/50 dark:border-red-900/30">
            <span className="font-hanken text-5xl font-black text-red-600 dark:text-red-400">
              {result.score}
            </span>
            <span className="font-inter text-xs text-gray-400 uppercase tracking-widest font-semibold">
              / 100
            </span>
          </div>
        </div>

        {result.scores && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: "Fluency", val: result.scores.fluency, color: "text-red-600 dark:text-red-400" },
              { label: "Pronunciation", val: result.scores.pronunciation, color: "text-blue-600 dark:text-blue-400" },
              { label: "Grammar", val: result.scores.grammar, color: "text-purple-600 dark:text-purple-400" },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-gray-50 dark:bg-gray-900/65 p-4 rounded-xl border border-gray-150 dark:border-gray-800 text-center space-y-1"
              >
                <p className="font-inter text-[10px] text-gray-450 dark:text-gray-550 uppercase font-bold tracking-wider">
                  {s.label}
                </p>
                <p className={`font-mono text-xl font-black ${s.color}`}>
                  {Math.round(s.val)}%
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-4">
          <h3 className="font-hanken text-base font-bold text-gray-955 dark:text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-red-600">feedback</span>
            Umpan Balik AI (Indonesia)
          </h3>
          <SpeakingFeedback feedback={result.feedback} />
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-2">
          <button
            onClick={onRetry}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-750 text-white font-hanken font-bold px-6 py-3.5 rounded-xl hover:shadow-lg transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined">refresh</span>
            Coba Praktik Lagi
          </button>
          <button
            onClick={onBackToScenarios}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-800 dark:text-white font-hanken font-bold px-6 py-3.5 rounded-xl transition-all border border-transparent dark:border-gray-700 cursor-pointer"
          >
            Kembali ke Skenario
          </button>
        </div>
      </div>
    </div>
  );
}
