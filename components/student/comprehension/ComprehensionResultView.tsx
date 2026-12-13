"use client";

import { PracticeIcon } from "../PracticeIcon";
import { sessionReward } from "../sessionReward";
import type { ComprehensionReviewItem } from "@/lib/comprehension-practice";

interface ComprehensionResultViewProps {
  title: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSec: number;
  reviewItems: ComprehensionReviewItem[];
  activeEvidenceQuote?: string | null;
  onHighlightEvidence?: (quote: string | null) => void;
  onRetry?: () => void;
  onBackToList: () => void;
  canRetry?: boolean;
}

export function ComprehensionResultView({
  title,
  score,
  correctCount,
  totalQuestions,
  durationSec,
  reviewItems,
  activeEvidenceQuote,
  onHighlightEvidence,
  onRetry,
  onBackToList,
  canRetry = true,
}: ComprehensionResultViewProps) {
  const scoreBadgeClass =
    score >= 80
      ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
      : score >= 50
      ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
      : "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 border-red-200 dark:border-red-500/30";

  const mins = Math.floor(durationSec / 60);
  const secs = durationSec % 60;
  const formattedDuration = mins > 0 ? `${mins}m ${secs}d` : `${secs}d`;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-6 md:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <PracticeIcon name={sessionReward(correctCount, totalQuestions).icon} size={36} />
              Hasil Latihan
            </span>
            <h2 className="font-hanken text-2xl font-bold text-gray-900 dark:text-white">
              {title}
            </h2>
            <p className="font-inter text-sm text-gray-500 dark:text-gray-400">
              Kamu menjawab benar <strong className="text-gray-900 dark:text-white">{correctCount}</strong> dari{" "}
              <strong className="text-gray-900 dark:text-white">{totalQuestions}</strong> soal
              {durationSec > 0 ? ` dalam ${formattedDuration}` : ""}.
            </p>
          </div>

          <div
            data-testid="comprehension-score-badge"
            className={`px-6 py-4 rounded-2xl border text-center min-w-[130px] ${scoreBadgeClass}`}
          >
            <div className="font-mono text-3xl font-black">{Math.round(score)}%</div>
            <div className="font-inter text-[11px] font-semibold uppercase tracking-wider opacity-80">
              Skor Akhir
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t border-gray-100 dark:border-gray-800">
          {canRetry && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-hanken text-sm font-bold transition-colors cursor-pointer flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-base">replay</span>
              Ulangi Paket
            </button>
          )}
          <button
            type="button"
            onClick={onBackToList}
            className="px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-hanken text-sm font-bold transition-colors cursor-pointer flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Kembali ke Daftar
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-hanken text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <PracticeIcon name="assessment" size={28} />
          Pembahasan Per Nomor
        </h3>

        {reviewItems.map((item, idx) => {
          const isEvidenceActive =
            Boolean(item.evidenceQuote) && activeEvidenceQuote === item.evidenceQuote;
          return (
            <div
              key={item.questionId}
              className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-6 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span
                    className={`w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center font-mono text-xs font-bold text-white ${
                      item.isCorrect ? "bg-emerald-600" : "bg-red-600"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="space-y-1">
                    {item.skillTag && (
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                        {item.skillTag}
                      </span>
                    )}
                    <p className="font-hanken font-bold text-gray-900 dark:text-white leading-relaxed">
                      {item.questionText}
                    </p>
                  </div>
                </div>
                <span
                  className={`flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-bold ${
                    item.isCorrect
                      ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                      : "bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300"
                  }`}
                >
                  {item.isCorrect ? "Benar" : "Salah"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-inter">
                <div
                  className={`rounded-xl p-3 border ${
                    item.isCorrect
                      ? "bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30"
                      : "bg-red-50/70 dark:bg-red-500/10 border-red-200 dark:border-red-500/30"
                  }`}
                >
                  <div className="text-[11px] font-bold uppercase text-gray-500 dark:text-gray-400 mb-1">
                    Jawaban Kamu
                  </div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {item.selectedOption}
                  </div>
                </div>

                <div className="rounded-xl p-3 border bg-emerald-50/50 dark:bg-emerald-500/10 border-emerald-200/80 dark:border-emerald-500/20">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400 mb-1">
                    Jawaban Benar
                  </div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {item.correctAnswer}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-blue-50/60 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 p-4 space-y-2">
                <div className="text-xs font-bold text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                  <PracticeIcon name="hint" size={20} />
                  Pembahasan
                </div>
                <p className="font-inter text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                  {item.explanation}
                </p>

                {item.evidenceQuote && onHighlightEvidence && (
                  <button
                    type="button"
                    onClick={() =>
                      onHighlightEvidence(isEvidenceActive ? null : item.evidenceQuote)
                    }
                    className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isEvidenceActive
                        ? "bg-emerald-600 text-white"
                        : "bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-50 dark:hover:bg-emerald-500/20"
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">find_in_page</span>
                    {isEvidenceActive ? "Hapus Sorotan Bukti" : "Sorot Bukti di Bacaan"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
