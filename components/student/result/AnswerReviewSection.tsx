"use client";

import React, { useState } from "react";

// ── Types ──────────────────────────────────────────────────────────

interface QuestionReview {
  questionId: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  selectedAnswer: string;
  isCorrect: boolean;
  explanation: string | null;
  metadata: Record<string, unknown> | null;
}

interface WritingFeedbackData {
  essay: string;
  wordCount: number;
  feedback: unknown;
}

interface SpeakingFeedbackData {
  transcript: string | null;
  audioUrl: string | null;
  feedback: unknown;
}

export interface SectionReview {
  sectionType: string;
  rawScore: number;
  totalQuestions: number;
  correctCount: number;
  questions?: QuestionReview[];
  writingFeedback?: WritingFeedbackData;
  speakingFeedback?: SpeakingFeedbackData;
}

export interface AnswerReviewSectionProps {
  sections: SectionReview[];
  isLoading?: boolean;
}

// ── Section metadata ───────────────────────────────────────────────

const SECTION_LABELS: Record<string, string> = {
  VOCABULARY: "Vocabulary",
  GRAMMAR: "Grammar",
  LISTENING: "Listening",
  READING: "Reading",
  WRITING: "Writing",
  SPEAKING: "Speaking",
};

const FEEDBACK_LABELS: Record<string, string> = {
  grammar: "Tata bahasa",
  vocabulary: "Kosakata",
  content: "Isi",
  organization: "Susunan",
  fluency: "Kelancaran",
  pronunciation: "Pengucapan",
};

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

// ── Component ──────────────────────────────────────────────────────

export default function AnswerReviewSection({ sections, isLoading }: AnswerReviewSectionProps) {
  // Only show sections that have data to review
  const objectiveSections = sections.filter((s) => s.questions && s.questions.length > 0);
  const writingSection = sections.find((s) => s.writingFeedback);
  const speakingSection = sections.find((s) => s.speakingFeedback);

  const allTabs = [
    ...objectiveSections.map((s) => s.sectionType),
    ...(writingSection ? ["WRITING"] : []),
    ...(speakingSection ? ["SPEAKING"] : []),
  ];

  const [activeSection, setActiveSection] = useState(allTabs[0] ?? "VOCABULARY");
  const [showOnlyWrong, setShowOnlyWrong] = useState(false);

  // Keep activeSection in sync if allTabs changes
  const effectiveSection = allTabs.includes(activeSection) ? activeSection : (allTabs[0] ?? "VOCABULARY");

  if (isLoading) {
    return (
      <p role="status" className="font-inter text-base text-gray-600">
        Memuat soal dan pembahasan...
      </p>
    );
  }

  if (allTabs.length === 0) {
    return <p className="font-inter text-base text-gray-600">Pembahasan belum tersedia untuk tes ini.</p>;
  }

  const currentObjective = objectiveSections.find((s) => s.sectionType === effectiveSection);

  // Stats for the active objective section
  const totalQ = currentObjective?.questions?.length ?? 0;
  const correctQ = currentObjective?.questions?.filter((q) => q.isCorrect).length ?? 0;
  const wrongQ = totalQ - correctQ;
  const displayQuestions = showOnlyWrong
    ? (currentObjective?.questions ?? []).filter((q) => !q.isCorrect)
    : (currentObjective?.questions ?? []);

  return (
    <div className="space-y-5">
      {/* Section tabs */}
      <div className="flex flex-wrap gap-2">
        {allTabs.map((type) => {
          const isActive = type === effectiveSection;

          return (
            <button
              key={type}
              onClick={() => { setActiveSection(type); setShowOnlyWrong(false); }}
              aria-pressed={isActive}
              className={`min-h-11 px-5 rounded-full border font-inter text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "bg-primary border-primary text-white"
                  : "bg-white border-primary/15 text-gray-700 hover:border-primary/40"
              }`}
            >
              {SECTION_LABELS[type] ?? type}
            </button>
          );
        })}
      </div>

      {/* Objective section content */}
      {currentObjective && (
        <div className="space-y-4">
          {/* Stats bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-inter text-base text-gray-700">
              <strong className="text-primary">{correctQ} benar</strong> dan{" "}
              <strong className="text-primary">{wrongQ} salah</strong> dari {totalQ} soal
            </p>
            {wrongQ > 0 && (
              <button
                onClick={() => setShowOnlyWrong((v) => !v)}
                aria-pressed={showOnlyWrong}
                className="min-h-11 font-inter text-sm font-semibold text-teal-800 underline underline-offset-4 hover:text-primary cursor-pointer"
              >
                {showOnlyWrong ? "Tampilkan semua soal" : "Hanya yang salah"}
              </button>
            )}
          </div>

          {/* Question list */}
          <div className="space-y-3">
            {displayQuestions.map((q) => (
              <QuestionCard
                key={q.questionId}
                question={q}
                number={(currentObjective.questions ?? []).indexOf(q) + 1}
              />
            ))}
          </div>
        </div>
      )}

      {/* Writing feedback */}
      {effectiveSection === "WRITING" && writingSection?.writingFeedback && (
        <SubjectiveFeedbackCard
          type="writing"
          content={writingSection.writingFeedback.essay}
          wordCount={writingSection.writingFeedback.wordCount}
          feedback={writingSection.writingFeedback.feedback}
          rawScore={writingSection.rawScore}
        />
      )}

      {/* Speaking feedback */}
      {effectiveSection === "SPEAKING" && speakingSection?.speakingFeedback && (
        <SubjectiveFeedbackCard
          type="speaking"
          content={speakingSection.speakingFeedback.transcript}
          feedback={speakingSection.speakingFeedback.feedback}
          rawScore={speakingSection.rawScore}
        />
      )}
    </div>
  );
}

// ── QuestionCard ────────────────────────────────────────────────────

function QuestionCard({ question, number }: { question: QuestionReview; number: number }) {
  const [expanded, setExpanded] = useState(!question.isCorrect);

  return (
    <div className="bg-white rounded-2xl border border-primary/10 p-5 sm:p-6">
      <button
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full flex items-start gap-4 text-left cursor-pointer"
      >
        <span className="flex-grow min-w-0">
          <span className="flex items-center gap-2 font-inter text-sm font-semibold">
            <span className="text-gray-600">Soal {number}</span>
            <span className={question.isCorrect ? "text-teal-800" : "text-red-700"}>
              {question.isCorrect ? "Benar" : question.selectedAnswer ? "Salah" : "Tidak dijawab"}
            </span>
          </span>
          <span className="mt-1.5 block font-inter text-base leading-relaxed text-primary">
            {question.questionText}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`material-symbols-outlined text-gray-600 transition-transform flex-shrink-0 ${expanded ? "rotate-180" : ""}`}
        >
          expand_more
        </span>
      </button>

      {expanded && (
        <div className="mt-5 space-y-5">
          <ul className="space-y-2">
            {question.options.map((opt, i) => {
              const isCorrectOption = opt === question.correctAnswer;
              const isWrongSelection = opt === question.selectedAnswer && !question.isCorrect;

              return (
                <li
                  key={`${question.questionId}-opt-${i}`}
                  className={`flex items-start gap-3 rounded-xl px-4 py-2.5 font-inter text-base leading-relaxed ${
                    isCorrectOption
                      ? "bg-teal-100 text-teal-950"
                      : isWrongSelection
                      ? "bg-red-50 text-red-900"
                      : "text-gray-700"
                  }`}
                >
                  <span className="font-semibold">{OPTION_LETTERS[i] ?? String(i + 1)}</span>
                  <span className="flex-grow">{opt}</span>
                  {(isCorrectOption || isWrongSelection) && (
                    <span className="shrink-0 text-sm font-semibold leading-[inherit]">
                      {isCorrectOption ? "Jawaban benar" : "Jawaban Anda"}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          {question.explanation && (
            <div className="border-t border-primary/10 pt-5">
              <h3 className="font-inter text-sm font-semibold text-primary">Penjelasan</h3>
              <p className="mt-1.5 max-w-prose font-inter text-base leading-relaxed text-gray-700">
                {question.explanation}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── SubjectiveFeedbackCard (Writing / Speaking) ────────────────────

interface SubjectiveFeedbackCardProps {
  type: "writing" | "speaking";
  content: string | null;
  wordCount?: number;
  feedback: unknown;
  rawScore: number;
}

interface FeedbackFields {
  grammar?: string;
  vocabulary?: string;
  content?: string;
  organization?: string;
  fluency?: string;
  pronunciation?: string;
  suggestions?: string[];
  overallFeedback?: string;
  [key: string]: unknown;
}

function SubjectiveFeedbackCard({ type, content, wordCount, feedback, rawScore }: SubjectiveFeedbackCardProps) {
  const fb = (typeof feedback === "object" && feedback !== null ? feedback : {}) as FeedbackFields;

  const feedbackEntries = Object.entries(fb).filter(
    ([key, val]) => typeof val === "string" && key !== "overallFeedback" && key !== "scoringContext" && val.length > 0
  );

  return (
    <div className="bg-white rounded-2xl border border-primary/10 p-5 sm:p-8 space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-hanken text-2xl font-bold text-primary">
            {type === "writing" ? "Esai Anda" : "Transkrip rekaman Anda"}
          </h2>
          {wordCount !== undefined && (
            <p className="mt-1 font-inter text-sm text-gray-600">{wordCount} kata</p>
          )}
        </div>
        <p className="font-hanken text-4xl font-bold leading-none text-primary">
          <span className="sr-only">Skor </span>
          {Math.round(rawScore)}
        </p>
      </div>

      {content && (
        <p className="max-w-prose font-inter text-base leading-relaxed text-gray-700 whitespace-pre-line">
          {content}
        </p>
      )}

      {feedbackEntries.length > 0 && (
        <section className="border-t border-primary/10 pt-8">
          <h3 className="font-hanken text-xl font-bold text-primary">Umpan balik AI</h3>
          <dl className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
            {feedbackEntries.map(([key, value]) => (
              <div key={key}>
                <dt className="font-inter text-sm font-semibold text-primary first-letter:uppercase">
                  {FEEDBACK_LABELS[key] ?? key}
                </dt>
                <dd className="mt-1.5 font-inter text-base leading-relaxed text-gray-700">
                  {String(value)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {fb.suggestions && fb.suggestions.length > 0 && (
        <section className="border-t border-primary/10 pt-8">
          <h3 className="font-hanken text-xl font-bold text-primary">Yang bisa diperbaiki</h3>
          <ul className="mt-4 max-w-prose space-y-3 list-disc pl-5 marker:text-teal-700">
            {fb.suggestions.map((s: string, i: number) => (
              <li key={`${s.slice(0, 20)}-${i}`} className="pl-1 font-inter text-base leading-relaxed text-gray-700">
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
