"use client";

import {
  PRACTICE_LEVELS,
  PRACTICE_LEVEL_LABELS,
  READING_CATEGORIES,
  READING_CATEGORY_LABELS,
  type PracticeLevel,
  type ReadingCategoryValue,
} from "@/lib/comprehension-practice";
import type { ReadingPassageSummary } from "@/components/student/comprehension/types";

interface ReadingPassageListProps {
  passages: ReadingPassageSummary[];
  levelFilter: PracticeLevel | "";
  categoryFilter: ReadingCategoryValue | "";
  onLevelChange: (level: PracticeLevel | "") => void;
  onCategoryChange: (category: ReadingCategoryValue | "") => void;
  onSelectPassage: (passageId: string) => void;
  isLoading: boolean;
}

export function ReadingPassageList({
  passages,
  levelFilter,
  categoryFilter,
  onLevelChange,
  onCategoryChange,
  onSelectPassage,
  isLoading,
}: ReadingPassageListProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-850 rounded-2xl border border-gray-150 dark:border-gray-700 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mr-1">
            Level:
          </span>
          <button
            type="button"
            onClick={() => onLevelChange("")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              levelFilter === ""
                ? "bg-emerald-600 text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            Semua
          </button>
          {PRACTICE_LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onLevelChange(lvl)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                levelFilter === lvl
                  ? "bg-emerald-600 text-white"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {PRACTICE_LEVEL_LABELS[lvl]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="reading-category-filter"
            className="text-xs font-bold uppercase tracking-wider text-gray-400"
          >
            Kategori:
          </label>
          <select
            id="reading-category-filter"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value as ReadingCategoryValue | "")}
            className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200"
          >
            <option value="">Semua Kategori</option>
            {READING_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {READING_CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-52 rounded-3xl bg-white dark:bg-gray-850 border border-gray-150 dark:border-gray-700 animate-pulse p-6"
            />
          ))}
        </div>
      ) : passages.length === 0 ? (
        <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-10 text-center space-y-2">
          <span className="material-symbols-outlined text-4xl text-gray-400">menu_book</span>
          <h3 className="font-hanken font-bold text-gray-900 dark:text-white">
            Belum ada bacaan untuk filter ini
          </h3>
          <p className="font-inter text-sm text-gray-500 dark:text-gray-400">
            Coba ganti filter level atau kategori untuk melihat paket bacaan lain.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {passages.map((passage) => (
            <button
              key={passage.id}
              type="button"
              onClick={() => onSelectPassage(passage.id)}
              className="group text-left bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-6 hover:border-emerald-500/50 hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                      {PRACTICE_LEVEL_LABELS[passage.level]}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                      {READING_CATEGORY_LABELS[passage.category]}
                    </span>
                  </div>
                  {passage.bestScore !== null && (
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300">
                      Terbaik: {Math.round(passage.bestScore)}%
                    </span>
                  )}
                </div>

                <h3 className="font-hanken text-lg font-bold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {passage.title}
                </h3>

                <p className="font-inter text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-3">
                  {passage.description}
                </p>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs font-inter text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">quiz</span>
                    {passage.questionCount} soal
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">schedule</span>
                    ~{passage.estimatedMinutes} mnt
                  </span>
                </div>
                <span className="font-hanken font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  Mulai
                  <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
                    arrow_forward
                  </span>
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
