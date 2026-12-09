"use client";

import type { SanitizedComprehensionQuestion } from "@/lib/comprehension-practice";

interface ComprehensionQuestionListProps {
  questions: SanitizedComprehensionQuestion[];
  answers: Record<string, string>;
  onSelectAnswer: (questionId: string, option: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  submitLabel?: string;
  accent?: "emerald" | "teal";
  error?: string | null;
}

export function ComprehensionQuestionList({
  questions,
  answers,
  onSelectAnswer,
  onSubmit,
  isSubmitting,
  submitLabel = "Kumpulkan & Lihat Pembahasan",
  accent = "emerald",
  error,
}: ComprehensionQuestionListProps) {
  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;
  const remaining = questions.length - answeredCount;

  const badgeClass =
    accent === "emerald"
      ? "bg-emerald-600 text-white"
      : "bg-teal-600 text-white";
  const selectedBorder =
    accent === "emerald"
      ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/10"
      : "border-teal-500 bg-teal-50/70 dark:bg-teal-500/10";
  const selectedDot =
    accent === "emerald"
      ? "border-emerald-500 bg-emerald-500 text-white"
      : "border-teal-500 bg-teal-500 text-white";
  const submitClass =
    accent === "emerald"
      ? "bg-emerald-600 hover:bg-emerald-700"
      : "bg-teal-600 hover:bg-teal-700";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between bg-white dark:bg-gray-850 rounded-2xl border border-gray-150 dark:border-gray-700 px-5 py-3.5 shadow-sm">
        <span className="font-inter text-xs font-semibold text-gray-500 dark:text-gray-400">
          Progres Jawaban
        </span>
        <span className="font-mono text-xs font-bold text-gray-900 dark:text-white">
          {answeredCount} / {questions.length} terjawab
        </span>
      </div>

      <div
        data-testid="comprehension-number-nav"
        className="flex flex-wrap items-center gap-2 px-1"
        aria-label="Navigasi nomor soal"
      >
        {questions.map((question, idx) => {
          const done = Boolean(answers[question.id]);
          return (
            <a
              key={question.id}
              href={`#comprehension-question-${idx + 1}`}
              data-answered={done}
              aria-label={`Soal ${idx + 1}, ${done ? "sudah dijawab" : "belum dijawab"}`}
              className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold border-2 transition-colors ${
                done
                  ? `border-transparent ${badgeClass}`
                  : "border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
              }`}
            >
              {idx + 1}
            </a>
          );
        })}
      </div>

      {questions.map((question, idx) => {
        const selected = answers[question.id];
        return (
          <div
            key={question.id}
            id={`comprehension-question-${idx + 1}`}
            data-testid={`comprehension-question-${idx + 1}`}
            className={`bg-white dark:bg-gray-850 rounded-3xl border p-6 shadow-sm space-y-4 scroll-mt-24 ${selected ? "border-gray-150 dark:border-gray-700" : "border-amber-200 dark:border-amber-500/30"}`}
          >
            <div className="flex items-start gap-3.5">
              <span
                className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center font-mono text-sm font-bold ${badgeClass}`}
              >
                {idx + 1}
              </span>
              <div className="space-y-1 flex-1">
                {question.skillTag && (
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                    {question.skillTag}
                  </span>
                )}
                <h3 className="font-hanken text-base md:text-lg font-bold text-gray-900 dark:text-white leading-relaxed">
                  {question.questionText}
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pl-0 md:pl-11">
              {question.options.map((option, optIdx) => {
                const isSelected = selected === option;
                const letter = String.fromCharCode(65 + optIdx);
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onSelectAnswer(question.id, option)}
                    className={`w-full text-left flex items-center gap-3.5 rounded-xl border-2 px-4 py-3.5 transition-all cursor-pointer disabled:opacity-60 ${
                      isSelected
                        ? selectedBorder
                        : "border-gray-100 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-600 bg-transparent"
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold flex-shrink-0 transition-colors ${
                        isSelected
                          ? selectedDot
                          : "border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {letter}
                    </span>
                    <span
                      className={`font-inter text-sm leading-relaxed ${
                        isSelected
                          ? "font-semibold text-gray-950 dark:text-white"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {error && (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 rounded-2xl px-4 py-3 text-sm font-inter">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="font-inter text-xs text-gray-500 dark:text-gray-400">
          {allAnswered
            ? "Semua nomor sudah dijawab. Siap melihat hasil & pembahasan."
            : `Masih ada ${remaining} nomor yang belum dijawab.`}
        </p>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!allAnswered || isSubmitting}
          className={`w-full sm:w-auto px-6 py-3 rounded-xl font-hanken font-bold text-sm text-white transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${submitClass}`}
        >
          {isSubmitting ? (
            <>
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Menilai Jawaban...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-lg">check_circle</span>
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
