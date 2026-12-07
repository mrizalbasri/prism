"use client";

import { useState } from "react";
import HighlightableText from "@/components/student/HighlightableText";
import { ComprehensionQuestionList } from "@/components/student/comprehension/ComprehensionQuestionList";
import { ComprehensionResultView } from "@/components/student/comprehension/ComprehensionResultView";
import type {
  ReadingPassageDetail,
  ReadingSessionResult,
} from "@/components/student/comprehension/types";
import {
  PRACTICE_LEVEL_LABELS,
  READING_CATEGORY_LABELS,
} from "@/lib/comprehension-practice";

interface ReadingPracticeViewProps {
  passage: ReadingPassageDetail | null;
  result: ReadingSessionResult | null;
  answers: Record<string, string>;
  onSelectAnswer: (questionId: string, option: string) => void;
  onSubmit: () => void;
  onRetry: () => void;
  onBack: () => void;
  isSubmitting: boolean;
  submitError: string | null;
}

export function ReadingPracticeView({
  passage,
  result,
  answers,
  onSelectAnswer,
  onSubmit,
  onRetry,
  onBack,
  isSubmitting,
  submitError,
}: ReadingPracticeViewProps) {
  const [activeEvidenceQuote, setActiveEvidenceQuote] = useState<string | null>(null);
  const [showVocab, setShowVocab] = useState(false);

  const title = result?.title ?? passage?.title ?? "";
  const level = result?.level ?? passage?.level ?? "INTERMEDIATE";
  const category = result?.category ?? passage?.category ?? "ACADEMIC";
  const passageText = result?.passageText ?? passage?.passageText ?? "";
  const keyVocabulary = passage?.keyVocabulary ?? [];

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-gray-850 border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          Kembali ke Daftar Bacaan
        </button>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            {PRACTICE_LEVEL_LABELS[level]}
          </span>
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
            {READING_CATEGORY_LABELS[category]}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-4 lg:sticky lg:top-6">
          <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-6 md:p-8 shadow-sm max-h-[calc(100vh-11rem)] overflow-y-auto">
            <h2 className="font-hanken text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-4">
              {title}
            </h2>
            <HighlightableText
              key={`${passage?.id ?? result?.id ?? "reading"}-text`}
              text={passageText}
              evidenceQuote={result ? activeEvidenceQuote : null}
            />
          </div>

          {keyVocabulary.length > 0 && (
            <div className="bg-white dark:bg-gray-850 rounded-2xl border border-gray-150 dark:border-gray-700 p-4 shadow-sm">
              <button
                type="button"
                onClick={() => setShowVocab((v) => !v)}
                className="w-full flex items-center justify-between text-left cursor-pointer"
              >
                <span className="font-hanken text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-lg">
                    translate
                  </span>
                  Kosakata Kunci ({keyVocabulary.length})
                </span>
                <span className="material-symbols-outlined text-gray-400 text-lg">
                  {showVocab ? "expand_less" : "expand_more"}
                </span>
              </button>
              {showVocab && (
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
                  {keyVocabulary.map((item, idx) => (
                    <div
                      key={`${item.term}-${idx}`}
                      className="text-xs font-inter flex flex-col sm:flex-row sm:items-baseline gap-1"
                    >
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        {item.term}:
                      </span>
                      <span className="text-gray-600 dark:text-gray-300">{item.meaning}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div>
          {result ? (
            <ComprehensionResultView
              title={result.title}
              score={result.score}
              correctCount={result.correctCount}
              totalQuestions={result.totalQuestions}
              durationSec={result.durationSec}
              reviewItems={result.reviewItems}
              activeEvidenceQuote={activeEvidenceQuote}
              onHighlightEvidence={setActiveEvidenceQuote}
              onRetry={() => {
                setActiveEvidenceQuote(null);
                onRetry();
              }}
              onBackToList={() => {
                setActiveEvidenceQuote(null);
                onBack();
              }}
              canRetry={result.isPassageActive !== false}
            />
          ) : passage ? (
            <ComprehensionQuestionList
              questions={passage.questions}
              answers={answers}
              onSelectAnswer={onSelectAnswer}
              onSubmit={onSubmit}
              isSubmitting={isSubmitting}
              accent="emerald"
              error={submitError}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
