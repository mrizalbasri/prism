"use client";

import { useState } from "react";
import { PracticeAudioPlayer } from "./PracticeAudioPlayer";
import { ComprehensionQuestionList } from "@/components/student/comprehension/ComprehensionQuestionList";
import { ComprehensionResultView } from "@/components/student/comprehension/ComprehensionResultView";
import type {
  ListeningSessionResult,
  ListeningTrackDetail,
} from "@/components/student/comprehension/types";
import {
  LISTENING_CATEGORY_LABELS,
  PRACTICE_LEVEL_LABELS,
} from "@/lib/comprehension-practice";

interface ListeningPracticeViewProps {
  track: ListeningTrackDetail | null;
  result: ListeningSessionResult | null;
  answers: Record<string, string>;
  onSelectAnswer: (questionId: string, option: string) => void;
  onSubmit: () => void;
  onRetry: () => void;
  onBack: () => void;
  isSubmitting: boolean;
  submitError: string | null;
}

export function ListeningPracticeView({
  track,
  result,
  answers,
  onSelectAnswer,
  onSubmit,
  onRetry,
  onBack,
  isSubmitting,
  submitError,
}: ListeningPracticeViewProps) {
  const [showTranscript, setShowTranscript] = useState(true);

  const trackId = result?.trackId ?? track?.id ?? "";
  const title = result?.title ?? track?.title ?? "";
  const level = result?.level ?? track?.level ?? "INTERMEDIATE";
  const category = result?.category ?? track?.category ?? "DIALOGUE";
  const audioUrl = result ? result.audioUrl : track?.audioUrl ?? null;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-gray-850 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Kembali ke Daftar Audio
        </button>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300">
            {PRACTICE_LEVEL_LABELS[level]}
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
            {LISTENING_CATEGORY_LABELS[category]}
          </span>
        </div>
      </div>

      <PracticeAudioPlayer
        trackId={trackId}
        audioUrl={audioUrl}
        title={title}
        unlockedTranscript={result?.transcript ?? null}
      />

      {!result && (
        <div className="bg-teal-50/70 dark:bg-teal-500/10 border border-teal-200/70 dark:border-teal-500/20 rounded-2xl px-4 py-3 flex items-center gap-2.5 text-xs font-inter text-teal-800 dark:text-teal-200">
          <span className="material-symbols-outlined text-base">lock</span>
          Transkrip audio terkunci selama latihan dan akan otomatis terbuka setelah kamu mengumpulkan jawaban.
        </div>
      )}

      {result && (
        <div
          data-testid="listening-transcript-panel"
          className="bg-white dark:bg-gray-850 rounded-3xl border border-teal-200 dark:border-teal-500/30 p-6 shadow-sm space-y-3"
        >
          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <span className="font-hanken text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-teal-600">subtitles</span>
              Transkrip Audio (Terbuka)
            </span>
            <span className="material-symbols-outlined text-gray-400">
              {showTranscript ? "expand_less" : "expand_more"}
            </span>
          </button>
          {showTranscript && (
            <p className="font-inter text-sm text-gray-700 dark:text-gray-200 leading-relaxed whitespace-pre-line pt-2 border-t border-gray-100 dark:border-gray-800">
              {result.transcript}
            </p>
          )}
        </div>
      )}

      {result ? (
        <ComprehensionResultView
          title={result.title}
          score={result.score}
          correctCount={result.correctCount}
          totalQuestions={result.totalQuestions}
          durationSec={result.durationSec}
          reviewItems={result.reviewItems}
          onRetry={onRetry}
          onBackToList={onBack}
          canRetry={result.isTrackActive !== false}
        />
      ) : track ? (
        <ComprehensionQuestionList
          questions={track.questions}
          answers={answers}
          onSelectAnswer={onSelectAnswer}
          onSubmit={onSubmit}
          isSubmitting={isSubmitting}
          submitLabel="Kumpulkan & Buka Transkrip"
          accent="teal"
          error={submitError}
        />
      ) : null}
    </div>
  );
}
