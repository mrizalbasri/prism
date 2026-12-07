"use client";

import {
  PRACTICE_LEVEL_LABELS,
  type PracticeLevel,
} from "@/lib/comprehension-practice";
import type { ComprehensionHistoryItem } from "./types";

interface ComprehensionHistoryListProps {
  sessions: ComprehensionHistoryItem[];
  categoryLabels: Record<string, string>;
  emptyTitle: string;
  emptyDescription: string;
  onSelectSession: (sessionId: string) => void;
  onBrowse: () => void;
}

export function ComprehensionHistoryList({
  sessions,
  categoryLabels,
  emptyTitle,
  emptyDescription,
  onSelectSession,
  onBrowse,
}: ComprehensionHistoryListProps) {
  if (sessions.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-10 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto text-gray-400">
          <span className="material-symbols-outlined text-3xl">history</span>
        </div>
        <div className="space-y-1">
          <h3 className="font-hanken text-lg font-bold text-gray-900 dark:text-white">
            {emptyTitle}
          </h3>
          <p className="font-inter text-sm text-gray-500 dark:text-gray-400">
            {emptyDescription}
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowse}
          className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-hanken text-sm font-bold transition-colors cursor-pointer"
        >
          Mulai Latihan Sekarang
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sessions.map((session) => {
        const scoreColor =
          session.score >= 80
            ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15"
            : session.score >= 50
            ? "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/15"
            : "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/15";

        return (
          <button
            key={session.id}
            type="button"
            onClick={() => onSelectSession(session.id)}
            className="w-full text-left bg-white dark:bg-gray-850 rounded-2xl border border-gray-150 dark:border-gray-700 p-5 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
                  {PRACTICE_LEVEL_LABELS[session.level as PracticeLevel] ?? session.level}
                </span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                  {categoryLabels[session.category] ?? session.category}
                </span>
                <span className="font-inter text-xs text-gray-400">
                  {new Date(session.completedAt).toLocaleString("id-ID", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <h4 className="font-hanken font-bold text-gray-900 dark:text-white">
                {session.title}
              </h4>
              <p className="font-inter text-xs text-gray-500 dark:text-gray-400">
                Benar {session.correctCount} dari {session.totalQuestions} soal • Klik untuk buka pembahasan
              </p>
            </div>

            <div className="flex items-center gap-3 self-end sm:self-center">
              <span className={`px-3.5 py-2 rounded-xl font-mono text-base font-black ${scoreColor}`}>
                {Math.round(session.score)}%
              </span>
              <span className="material-symbols-outlined text-gray-400">chevron_right</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
