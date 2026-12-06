"use client";

import type { QuestionSectionType } from "./types";

interface SectionDifficultyFieldsProps {
  fixedSection?: QuestionSectionType;
  sectionType: QuestionSectionType;
  difficulty: string;
  onSectionTypeChange: (value: QuestionSectionType) => void;
  onDifficultyChange: (value: string) => void;
}

export default function SectionDifficultyFields({
  fixedSection,
  sectionType,
  difficulty,
  onSectionTypeChange,
  onDifficultyChange,
}: SectionDifficultyFieldsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
          Tipe Modul
        </label>
        <select
          disabled={!!fixedSection}
          value={sectionType}
          onChange={(e) => {
            onSectionTypeChange(e.target.value as QuestionSectionType);
          }}
          className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white disabled:opacity-50"
        >
          <option value="VOCABULARY">Vocabulary</option>
          <option value="GRAMMAR">Grammar</option>
          <option value="LISTENING">Listening</option>
          <option value="READING">Reading</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
          Tingkat Kesulitan
        </label>
        <select
          value={difficulty}
          onChange={(e) => onDifficultyChange(e.target.value)}
          className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white"
        >
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
      </div>
    </div>
  );
}
