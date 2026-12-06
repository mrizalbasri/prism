"use client";

import QuestionsTableRow from "./QuestionsTableRow";
import type { QuestionRow } from "./types";

interface QuestionsTableProps {
  isLoading: boolean;
  questions: QuestionRow[];
  onEditQuestion: (q: QuestionRow) => void;
  onDeleteQuestion: (id: string) => void;
}

export default function QuestionsTable({
  isLoading,
  questions,
  onEditQuestion,
  onDeleteQuestion,
}: QuestionsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="bg-gray-50/50 dark:bg-gray-900/30">
            <th className="text-gray-500 text-[10px] font-bold uppercase tracking-wider py-4 px-6 border-b border-gray-100 dark:border-gray-800">Modul</th>
            <th className="text-gray-500 text-[10px] font-bold uppercase tracking-wider py-4 px-6 border-b border-gray-100 dark:border-gray-800">Tingkat</th>
            <th className="text-gray-500 text-[10px] font-bold uppercase tracking-wider py-4 px-6 border-b border-gray-100 dark:border-gray-800 w-1/3">Teks Soal</th>
            <th className="text-gray-555 text-[10px] font-bold uppercase tracking-wider py-4 px-6 border-b border-gray-100 dark:border-gray-800 font-bold">Kunci</th>
            <th className="text-gray-500 text-[10px] font-bold uppercase tracking-wider py-4 px-6 border-b border-gray-100 dark:border-gray-800 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
          {isLoading ? (
            [...Array(5)].map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td className="py-6 px-6"><div className="h-4 w-16 bg-gray-200 dark:bg-gray-800 rounded-lg"></div></td>
                <td className="py-6 px-6"><div className="h-4 w-12 bg-gray-200 dark:bg-gray-800 rounded-lg"></div></td>
                <td className="py-6 px-6"><div className="h-4 w-48 bg-gray-200 dark:bg-gray-800 rounded-lg"></div></td>
                <td className="py-6 px-6"><div className="h-4 w-20 bg-gray-200 dark:bg-gray-800 rounded-lg"></div></td>
                <td className="py-6 px-6 text-right"><div className="h-4 w-12 bg-gray-200 dark:bg-gray-800 rounded-lg ml-auto"></div></td>
              </tr>
            ))
          ) : questions.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-12 text-center text-xs font-semibold text-gray-400 dark:text-gray-500 bg-gray-50/10 dark:bg-gray-900/5">
                Tidak ada soal ditemukan. Klik &quot;Tambah Soal Baru&quot; untuk mulai menambahkan.
              </td>
            </tr>
          ) : (
            questions.map((q) => (
              <QuestionsTableRow
                key={q.id}
                question={q}
                onEdit={onEditQuestion}
                onDelete={onDeleteQuestion}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
