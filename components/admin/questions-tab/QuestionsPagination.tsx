"use client";

interface QuestionsPaginationProps {
  page: number;
  totalPages: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function QuestionsPagination({
  page,
  totalPages,
  totalCount,
  onPrev,
  onNext,
}: QuestionsPaginationProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 border-t border-gray-150 dark:border-gray-800 bg-gray-50/10 dark:bg-gray-900/5">
      <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
        Halaman {page} dari {totalPages} ({totalCount} Soal)
      </span>
      <div className="flex items-center gap-2">
        <button
          disabled={page <= 1}
          onClick={onPrev}
          className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-gray-700 dark:text-gray-300 text-xs font-semibold cursor-pointer"
        >
          Sebelumnya
        </button>
        <button
          disabled={page >= totalPages}
          onClick={onNext}
          className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-gray-700 dark:text-gray-300 text-xs font-semibold cursor-pointer"
        >
          Selanjutnya
        </button>
      </div>
    </div>
  );
}
