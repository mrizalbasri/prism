"use client";

import { useRef, useState } from "react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";

type SampleQuestion = {
  id: "vocabulary" | "grammar" | "reading";
  label: string;
  tag: string;
  excerpt?: string;
  prompt: string;
  options: readonly string[];
  answer: string;
  explanation: string;
};

const QUESTIONS: readonly SampleQuestion[] = [
  {
    id: "vocabulary",
    label: "Vocabulary",
    tag: "VOCABULARY",
    prompt: 'Choose the correct synonym for "abundant".',
    options: ["Scarce", "Plentiful", "Minimal"],
    answer: "Plentiful",
    explanation:
      '"Abundant" dan "plentiful" berarti melimpah. "Scarce" berarti langka, sedangkan "minimal" berarti sangat sedikit.',
  },
  {
    id: "grammar",
    label: "Grammar",
    tag: "GRAMMAR",
    prompt: "The committee ___ reviewing the final proposal since Monday.",
    options: ["have been", "has been", "are"],
    answer: "has been",
    explanation:
      'Kata benda kolektif "committee" sebagai satu kesatuan memakai kata kerja tunggal "has been", dipasangkan dengan "since Monday" (present perfect continuous).',
  },
  {
    id: "reading",
    label: "Reading",
    tag: "READING",
    excerpt:
      "Although solar adoption expanded quickly, battery storage remained the main bottleneck for rural grids.",
    prompt: "What slowed down broader progress for rural grids?",
    options: ["Panel pricing", "Battery storage", "Limited sunlight"],
    answer: "Battery storage",
    explanation:
      'Frasa "remained the main bottleneck" secara langsung menunjuk "battery storage" sebagai hambatan utamanya.',
  },
];

export default function PlacementTestPreview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const feedbackRef = useRef<HTMLDivElement>(null);
  const firstOptionRef = useRef<HTMLButtonElement>(null);

  const question = QUESTIONS[activeIndex];
  const selected = answers[question.id] ?? null;
  const isCorrect = selected === question.answer;

  const focusLater = (target: () => HTMLElement | null) => {
    window.requestAnimationFrame(() => target()?.focus());
  };

  const handleSelect = (option: string) => {
    setAnswers((prev) => ({ ...prev, [question.id]: option }));
    focusLater(() => feedbackRef.current);
  };

  const handleReset = () => {
    setAnswers((prev) => ({ ...prev, [question.id]: null }));
    focusLater(() => firstOptionRef.current);
  };

  const handleNext = () => {
    const nextIdx = (activeIndex + 1) % QUESTIONS.length;
    setActiveIndex(nextIdx);
    const nextQuestion = QUESTIONS[nextIdx];
    const nextAnswered = answers[nextQuestion.id] !== undefined && answers[nextQuestion.id] !== null;
    focusLater(() => (nextAnswered ? feedbackRef.current : firstOptionRef.current));
  };

  const counterText = `${String(activeIndex + 1).padStart(2, "0")} / ${String(QUESTIONS.length).padStart(2, "0")}`;

  return (
    <div className="placement-stage">
      <div className="placement-stage-top">
        <span className="preview-label">COBA CONTOH SOAL</span>
        <div className="preview-skill-rail" role="group" aria-label="Pilih contoh skill tes">
          {QUESTIONS.map((item, idx) => {
            const answered = answers[item.id] !== undefined && answers[item.id] !== null;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={idx === activeIndex}
                onClick={() => setActiveIndex(idx)}
              >
                {item.label}
                {answered && <Check size={12} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="placement-preview">
        <div className="preview-heading">
          <span className="preview-chip">{question.tag}</span>
          <span className="preview-counter">{counterText}</span>
        </div>

        <div className="preview-question-body" key={question.id}>
          {question.excerpt && (
            <blockquote className="preview-excerpt" lang="en">
              “{question.excerpt}”
            </blockquote>
          )}

          <h3 lang="en">{question.prompt}</h3>
          <p className="preview-instruction">Pilih satu jawaban untuk melihat pembahasannya.</p>
        </div>

        <div className="preview-options" role="group" aria-label="Pilihan jawaban">
          {question.options.map((option, index) => {
            const isPicked = selected === option;
            const isAnswer = option === question.answer;
            let stateClass = "";
            if (selected !== null) {
              if (isAnswer) {
                stateClass = "is-correct";
              } else if (isPicked) {
                stateClass = "is-wrong";
              }
            }

            return (
              <button
                key={option}
                ref={index === 0 ? firstOptionRef : undefined}
                type="button"
                aria-pressed={isPicked}
                disabled={selected !== null}
                onClick={() => handleSelect(option)}
                className={stateClass}
              >
                <span className="option-letter">{String.fromCharCode(65 + index)}</span>
                <span className="option-label" lang="en">
                  {option}
                </span>
                {selected !== null && isAnswer && (
                  <span className="option-status correct" aria-hidden="true">
                    <Check size={15} />
                  </span>
                )}
                {selected !== null && isPicked && !isAnswer && (
                  <span className="option-status wrong" aria-hidden="true">
                    <X size={15} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" aria-atomic="true">
          {selected !== null && (
            <div
              ref={feedbackRef}
              tabIndex={-1}
              className={`preview-feedback ${isCorrect ? "is-correct" : "is-wrong"}`}
            >
              <strong>
                {isCorrect
                  ? `Tepat! Jawabannya "${question.answer}".`
                  : `Belum tepat. Jawaban yang benar adalah "${question.answer}".`}
              </strong>
              <p>{question.explanation}</p>
              <div className="preview-feedback-actions">
                <button type="button" className="feedback-reset" onClick={handleReset}>
                  <RotateCcw size={14} aria-hidden="true" />
                  Coba lagi
                </button>
                <button type="button" className="feedback-next" onClick={handleNext}>
                  Soal berikutnya
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
