"use client";

import type { RefObject } from "react";
import type { GeneratedQuestion } from "./types";

interface AiGeneratedQuestionsPreviewProps {
  previewRef: RefObject<HTMLDivElement | null>;
  questions: GeneratedQuestion[];
  generatedAudioUrl: string | null;
  onClearDraft: () => void;
  onSaveAll: () => void;
}

export default function AiGeneratedQuestionsPreview({
  previewRef,
  questions,
  generatedAudioUrl,
  onClearDraft,
  onSaveAll,
}: AiGeneratedQuestionsPreviewProps) {
  if (questions.length === 0) return null;

  return (
    <div ref={previewRef} className="space-y-6 pt-6 border-t border-gray-150 dark:border-gray-700 animate-fadeIn">
      <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-5 space-y-3">
        <h4 className="font-hanken font-bold text-blue-800 dark:text-blue-300 text-xs flex items-center gap-1.5 uppercase tracking-wider">
          <span className="material-symbols-outlined text-sm">visibility</span>
          Preview Hasil Soal AI ({questions.length} Soal)
        </h4>
        <p className="text-[11px] text-blue-600/80 dark:text-blue-450 leading-relaxed font-semibold">
          Silakan tinjau draf soal di bawah. Jika sudah sesuai, klik tombol simpan untuk memasukkan seluruh soal ini ke bank soal database.
        </p>
        {generatedAudioUrl && (
          <div className="flex items-center gap-3 bg-white dark:bg-gray-850 p-3 rounded-xl border border-blue-150 dark:border-blue-900/20 mt-2">
            <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">audiotrack</span>
            <div className="text-left">
              <span className="text-[10px] font-bold text-gray-450 block uppercase">Audio Ter-generate</span>
              <span className="text-xs font-mono font-semibold text-gray-700 dark:text-gray-300 block truncate max-w-xs">
                {generatedAudioUrl}
              </span>
            </div>
            <audio src={generatedAudioUrl} controls className="h-8 max-w-[200px] ml-auto" />
          </div>
        )}
      </div>

      <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
        {questions.map((q, idx) => (
          <div
            key={idx}
            className="bg-gray-50/50 dark:bg-gray-900/30 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 space-y-4 font-inter text-left"
          >
            <div className="flex justify-between items-start gap-4">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-mono text-xs font-bold flex items-center justify-center flex-shrink-0">
                {idx + 1}
              </span>
              <p className="font-inter text-xs text-gray-800 dark:text-gray-200 font-bold leading-relaxed flex-1">
                {q.questionText}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-10">
              {q.options.map((opt, oIdx) => {
                const isCorrect = opt === q.correctAnswer;
                return (
                  <div
                    key={oIdx}
                    className={`p-3 rounded-xl border text-xs font-semibold text-left transition-all ${
                      isCorrect
                        ? "bg-green-50/50 dark:bg-green-955/10 border-green-200 dark:border-green-900/30 text-green-700 dark:text-green-455 font-bold"
                        : "bg-white dark:bg-gray-850 border-gray-150 dark:border-gray-800 text-gray-650 dark:text-gray-350"
                    }`}
                  >
                    <span className="font-bold mr-2">{String.fromCharCode(65 + oIdx)}.</span> {opt}
                  </div>
                );
              })}
            </div>

            {q.explanation && (
              <div className="bg-amber-50/20 dark:bg-amber-955/5 border border-amber-100 dark:border-amber-900/20 rounded-xl p-3.5 text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed pl-10 flex gap-2">
                <span className="material-symbols-outlined text-sm text-amber-600 mt-0.5 select-none">lightbulb</span>
                <div>
                  <span className="font-bold block mb-0.5">Penjelasan Kunci Jawaban:</span>
                  {q.explanation}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-150 dark:border-gray-700">
        <button
          type="button"
          onClick={onClearDraft}
          className="px-5 py-2.5 text-xs font-bold text-gray-550 dark:text-gray-350 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer bg-transparent border-0"
        >
          Hapus Draft
        </button>
        <button
          type="button"
          onClick={onSaveAll}
          className="bg-green-600 hover:bg-green-700 text-white font-hanken font-bold text-xs px-6 py-2.5 rounded-xl hover:shadow-lg transition-all cursor-pointer border-0"
        >
          Simpan Semua ke Database
        </button>
      </div>
    </div>
  );
}
