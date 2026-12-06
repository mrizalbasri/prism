"use client";

import type { QuestionRow } from "./types";

interface QuestionsTableRowProps {
  question: QuestionRow;
  onEdit: (q: QuestionRow) => void;
  onDelete: (id: string) => void;
}

export default function QuestionsTableRow({
  question: q,
  onEdit,
  onDelete,
}: QuestionsTableRowProps) {
  return (
    <tr className="hover:bg-gray-50/40 dark:hover:bg-gray-900/10 transition-colors">
      <td className="py-4 px-6">
        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
          q.sectionType === "VOCABULARY" ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200/30" :
          q.sectionType === "GRAMMAR" ? "bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 border-purple-200/30" :
          q.sectionType === "LISTENING" ? "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400 border-teal-200/30" :
          "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 border-emerald-200/30"
        }`}>
          {q.sectionType}
        </span>
      </td>
      <td className="py-4 px-6">
        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
          q.difficulty === "EASY" ? "bg-green-50 dark:bg-green-950/20 text-green-600 dark:text-green-400 border-green-200/20" :
          q.difficulty === "MEDIUM" ? "bg-amber-50 dark:bg-amber-955/20 text-amber-600 dark:text-amber-400 border-amber-200/20" :
          "bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 border-red-200/20"
        }`}>
          {q.difficulty}
        </span>
      </td>
      <td className="py-4 px-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-gray-900 dark:text-white line-clamp-2 leading-relaxed" title={q.questionText}>
            {q.questionText.includes("Read the passage") ? q.questionText.split("\n\n").pop() : q.questionText}
          </p>
          {q.metadata?.audioUrl && (
            <div className="flex items-center gap-1.5 text-[9px] text-teal-600 dark:text-teal-400 font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[11px]">audiotrack</span>
              <span className="truncate max-w-[200px]" title={q.metadata.audioUrl}>{q.metadata.audioUrl.split("/").pop()}</span>
            </div>
          )}
          {q.questionText.includes("Read the passage") && (
            <div className="flex items-center gap-1.5 text-[9px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">
              <span className="material-symbols-outlined text-[11px]">chrome_reader_mode</span>
              <span>Memiliki Teks Bacaan</span>
            </div>
          )}
        </div>
      </td>
      <td className="py-4 px-6 text-xs font-bold text-gray-900 dark:text-white truncate max-w-xs font-mono" title={q.correctAnswer}>
        {q.correctAnswer}
      </td>
      <td className="py-4 px-6 text-right">
        <div className="flex justify-end gap-2">
          <button
            onClick={() => onEdit(q)}
            className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-955/40 p-2 rounded-xl transition-all border-0 bg-transparent cursor-pointer flex items-center"
            title="Edit Soal"
          >
            <span className="material-symbols-outlined text-lg">edit</span>
          </button>
          <button
            onClick={() => onDelete(q.id)}
            className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-955/40 p-2 rounded-xl transition-all border-0 bg-transparent cursor-pointer flex items-center"
            title="Hapus Soal"
          >
            <span className="material-symbols-outlined text-lg">delete</span>
          </button>
        </div>
      </td>
    </tr>
  );
}
