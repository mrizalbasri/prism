"use client";

import type { QuestionSectionType } from "./types";

interface QuestionsFilterBarProps {
  questionsSearch: string;
  onSearchChange: (value: string) => void;
  difficultyFilter: string;
  onDifficultyChange: (value: string) => void;
  sectionFilter: string;
  onSectionChange: (value: string) => void;
  fixedSection?: QuestionSectionType;
}

export default function QuestionsFilterBar({
  questionsSearch,
  onSearchChange,
  difficultyFilter,
  onDifficultyChange,
  sectionFilter,
  onSectionChange,
  fixedSection,
}: QuestionsFilterBarProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 border-b border-gray-150 dark:border-gray-700 bg-gray-50/20 dark:bg-gray-900/10">
      <div className="flex flex-wrap items-center gap-4 flex-1">
        <div className="flex-1 max-w-md relative">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
          <input
            type="text"
            value={questionsSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={sectionFilter === "LISTENING" ? "Cari naskah, teks soal atau topik..." : "Cari teks soal..."}
            className="w-full bg-white dark:bg-gray-900 border border-gray-255 dark:border-gray-745 rounded-xl pl-11 pr-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 placeholder-gray-400 transition-colors text-gray-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-555 uppercase tracking-wider">Kesulitan:</span>
          <select
            value={difficultyFilter}
            onChange={(e) => onDifficultyChange(e.target.value)}
            className="bg-white dark:bg-gray-900 border border-gray-255 dark:border-gray-745 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors text-gray-900 dark:text-white"
          >
            <option value="ALL">Semua Tingkat</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
        </div>
      </div>

      {!fixedSection && (
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">Modul:</span>
          <select
            value={sectionFilter}
            onChange={(e) => onSectionChange(e.target.value)}
            className="bg-white dark:bg-gray-900 border border-gray-255 dark:border-gray-745 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition-colors text-gray-900 dark:text-white"
          >
            <option value="ALL">Semua Modul</option>
            <option value="VOCABULARY">Vocabulary</option>
            <option value="GRAMMAR">Grammar</option>
            <option value="LISTENING">Listening</option>
            <option value="READING">Reading</option>
          </select>
        </div>
      )}
    </div>
  );
}
