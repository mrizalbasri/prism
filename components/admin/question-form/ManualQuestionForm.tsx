"use client";

import type { FormEvent } from "react";
import SectionDifficultyFields from "./SectionDifficultyFields";
import type { QuestionSectionType } from "./types";

interface ManualQuestionFormProps {
  fixedSection?: QuestionSectionType;
  sectionType: QuestionSectionType;
  difficulty: string;
  audioUrl: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  onSectionTypeChange: (value: QuestionSectionType) => void;
  onDifficultyChange: (value: string) => void;
  onAudioUrlChange: (value: string) => void;
  onQuestionTextChange: (value: string) => void;
  onOptionsChange: (value: string[]) => void;
  onCorrectAnswerChange: (value: string) => void;
  onExplanationChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
}

export default function ManualQuestionForm({
  fixedSection,
  sectionType,
  difficulty,
  audioUrl,
  questionText,
  options,
  correctAnswer,
  explanation,
  onSectionTypeChange,
  onDifficultyChange,
  onAudioUrlChange,
  onQuestionTextChange,
  onOptionsChange,
  onCorrectAnswerChange,
  onExplanationChange,
  onClose,
  onSubmit,
}: ManualQuestionFormProps) {
  return (
    <form onSubmit={onSubmit}>
      <div className="p-6 space-y-6 text-left">
        <SectionDifficultyFields
          fixedSection={fixedSection}
          sectionType={sectionType}
          difficulty={difficulty}
          onSectionTypeChange={onSectionTypeChange}
          onDifficultyChange={onDifficultyChange}
        />

        {sectionType === "LISTENING" && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
              Audio File URL
            </label>
            <input
              type="text"
              value={audioUrl}
              onChange={(e) => onAudioUrlChange(e.target.value)}
              placeholder="Contoh: /audio/hotel-receptionist.mp3"
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white"
            />
            <span className="text-[10px] text-gray-450 dark:text-gray-500 block leading-normal">
              * Pastikan berkas suara .mp3/.wav sudah tersimpan dalam folder `/public/audio/` aplikasi terlebih dahulu.
            </span>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
            Teks Soal
          </label>
          <textarea
            value={questionText}
            onChange={(e) => onQuestionTextChange(e.target.value)}
            placeholder={
              sectionType === "READING"
                ? 'Penting: Ketik bacaan dalam tanda kutip dua dan berikan pertanyaan di luarnya. Contoh: "The Amazon is..." Based on the passage, why is...'
                : "Masukkan kalimat pertanyaan..."
            }
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 text-xs font-semibold focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white h-24 resize-none leading-relaxed"
          />
        </div>

        <div className="space-y-3">
          <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
            Pilihan Jawaban & Kunci Jawaban
          </label>
          <div className="space-y-2">
            {options.map((option, idx) => {
              const optLabel = String.fromCharCode(65 + idx);
              const isChecked = correctAnswer === option && option.trim() !== "";
              return (
                <div key={idx} className="flex items-center gap-3">
                  <label className="flex items-center justify-center w-8 h-8 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-xs font-bold text-gray-650 dark:text-gray-450 flex-shrink-0 cursor-pointer">
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={correctAnswer === option && option !== ""}
                      onChange={() => onCorrectAnswerChange(option)}
                      className="hidden"
                    />
                    <div
                      onClick={() => onCorrectAnswerChange(option)}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors border ${
                        isChecked
                          ? "border-green-600 bg-green-600 text-white"
                          : "border-gray-300 dark:border-gray-655 hover:border-blue-550"
                      }`}
                    >
                      {isChecked ? <span className="material-symbols-outlined text-xs">check</span> : optLabel}
                    </div>
                  </label>
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => {
                      const newOptions = [...options];
                      newOptions[idx] = e.target.value;
                      onOptionsChange(newOptions);
                      // Keep correctAnswer in sync when editing the currently selected option.
                      if (correctAnswer === option) {
                        onCorrectAnswerChange(e.target.value);
                      }
                    }}
                    placeholder={`Pilihan Jawaban ${optLabel}`}
                    className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-550 text-gray-900 dark:text-white"
                  />
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
            Penjelasan Jawaban (Opsional)
          </label>
          <textarea
            value={explanation}
            onChange={(e) => onExplanationChange(e.target.value)}
            placeholder="Mengapa kunci jawaban tersebut benar..."
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 text-xs font-semibold focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white h-20 resize-none leading-relaxed"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 p-6 border-t border-gray-150 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/10">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 text-xs font-bold text-gray-550 dark:text-gray-350 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer bg-transparent border-0"
        >
          Batal
        </button>
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white font-hanken font-bold text-xs px-6 py-2.5 rounded-xl hover:shadow-lg transition-all cursor-pointer border-0"
        >
          Simpan Soal
        </button>
      </div>
    </form>
  );
}
