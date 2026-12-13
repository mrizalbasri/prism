import { PracticeIcon, type PracticeArt } from "../PracticeIcon";
import {
  LISTENING_CATEGORY_LABELS,
  PRACTICE_LEVEL_LABELS,
  READING_CATEGORY_LABELS,
} from "@/lib/comprehension-practice";
import type { ListeningTrackSummary, ReadingPassageSummary } from "./types";

export type PracticeMaterial = ReadingPassageSummary | ListeningTrackSummary;

const categoryIcons = {
  ACADEMIC: "academic",
  CAMPUS: "campus",
  SCIENCE: "technical",
  TECHNOLOGY: "technology",
  BUSINESS: "business",
  LECTURE: "academic",
  DIALOGUE: "dialogue",
  CAMPUS_ANNOUNCEMENT: "announcement",
  INTERVIEW: "speaking",
} satisfies Record<PracticeMaterial["category"], PracticeArt>;

const labels = { ...READING_CATEGORY_LABELS, ...LISTENING_CATEGORY_LABELS };

export function PracticeMaterialCard({ item, onSelect }: {
  item: PracticeMaterial;
  onSelect: (id: string) => void;
}) {
  const listening = "hasAudioFile" in item;
  const attempted = item.sessionCount > 0;
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className="group min-w-0 flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm hover:border-teal-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 dark:border-gray-700 dark:bg-gray-850 dark:hover:border-teal-400 cursor-pointer transition-colors"
    >
      <span className="flex w-full items-center gap-3">
        <PracticeIcon name={categoryIcons[item.category]} size={44} className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1" />
        <span>
          <span className="block text-sm font-bold text-gray-800 dark:text-gray-100">{labels[item.category]}</span>
          <span className="block text-xs font-semibold text-teal-700 dark:text-teal-300">{PRACTICE_LEVEL_LABELS[item.level]}</span>
        </span>
      </span>
      <span className="w-full space-y-1.5 wrap-anywhere">
        <span className="block font-hanken text-lg font-bold leading-snug text-gray-950 dark:text-white">{item.title}</span>
        <span className="line-clamp-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">{item.description}</span>
      </span>
      <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600 dark:text-gray-300">
        <span>{item.questionCount} soal</span>
        <span>±{item.estimatedMinutes} menit</span>
        {listening && <span>{item.hasAudioFile ? "Audio Studio" : "TTS Adaptif"}</span>}
      </span>
      <span className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs dark:border-gray-700">
        <span className="text-gray-600 dark:text-gray-300">
          {attempted ? `${item.sessionCount} sesi` : "Belum dikerjakan"}
          {item.bestScore !== null && <span className="font-semibold"> · Terbaik {Math.round(item.bestScore)}%</span>}
        </span>
        <span className="inline-flex items-center gap-1 font-bold text-teal-700 dark:text-teal-300">
          {attempted ? "Ulangi" : listening ? "Dengarkan" : "Mulai"}
          <span aria-hidden="true" className="material-symbols-outlined text-base motion-safe:transition-transform motion-safe:group-hover:translate-x-1">arrow_forward</span>
        </span>
      </span>
    </button>
  );
}
