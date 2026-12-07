"use client";

import { createEmptyQuestionDraft, type AdminQuestionDraft } from "./types";

interface ComprehensionQuestionsEditorProps {
  mode: "reading" | "listening";
  questions: AdminQuestionDraft[];
  onChange: (next: AdminQuestionDraft[]) => void;
}

const SKILL_SUGGESTIONS = [
  "Main Idea",
  "Detail",
  "Inference",
  "Cause & Effect",
  "Vocabulary",
  "Purpose",
];

export function ComprehensionQuestionsEditor({
  mode,
  questions,
  onChange,
}: ComprehensionQuestionsEditorProps) {
  const updateQuestion = (index: number, patch: Partial<AdminQuestionDraft>) => {
    const next = questions.map((q, i) => (i === index ? { ...q, ...patch } : q));
    onChange(next);
  };

  const updateOption = (qIndex: number, optIndex: number, value: string) => {
    const target = questions[qIndex];
    const prevValue = target.options[optIndex];
    const nextOptions = target.options.map((o, i) => (i === optIndex ? value : o));
    const nextCorrect =
      target.correctAnswer === prevValue ? value : target.correctAnswer;
    updateQuestion(qIndex, { options: nextOptions, correctAnswer: nextCorrect });
  };

  const addOption = (qIndex: number) => {
    const target = questions[qIndex];
    if (target.options.length >= 6) return;
    updateQuestion(qIndex, { options: [...target.options, ""] });
  };

  const removeOption = (qIndex: number, optIndex: number) => {
    const target = questions[qIndex];
    if (target.options.length <= 2) return;
    const removed = target.options[optIndex];
    const nextOptions = target.options.filter((_, i) => i !== optIndex);
    updateQuestion(qIndex, {
      options: nextOptions,
      correctAnswer: target.correctAnswer === removed ? "" : target.correctAnswer,
    });
  };

  const moveQuestion = (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= questions.length) return;
    const next = [...questions];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    onChange(next);
  };

  const removeQuestion = (index: number) => {
    if (questions.length <= 1) return;
    onChange(questions.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-hanken font-bold text-sm text-gray-900 dark:text-white">
            Daftar Pertanyaan ({questions.length})
          </h4>
          <p className="font-inter text-xs text-gray-500 dark:text-gray-400">
            Minimal 1 pertanyaan. Pilih salah satu opsi sebagai kunci jawaban dan isi pembahasan Bahasa Indonesia.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange([...questions, createEmptyQuestionDraft()])}
          disabled={questions.length >= 20}
          className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          Tambah Soal
        </button>
      </div>

      <div className="space-y-4">
        {questions.map((q, qIdx) => {
          const nonEmptyOptions = q.options.filter((o) => o.trim().length > 0);
          return (
            <div
              key={qIdx}
              className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-900/40 p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-600 text-white">
                  Soal #{qIdx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveQuestion(qIdx, -1)}
                    disabled={qIdx === 0}
                    className="p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-40 cursor-pointer"
                    title="Pindah ke atas"
                  >
                    <span className="material-symbols-outlined text-sm">arrow_upward</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => moveQuestion(qIdx, 1)}
                    disabled={qIdx === questions.length - 1}
                    className="p-1.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 disabled:opacity-40 cursor-pointer"
                    title="Pindah ke bawah"
                  >
                    <span className="material-symbols-outlined text-sm">arrow_downward</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeQuestion(qIdx)}
                    disabled={questions.length <= 1}
                    className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 disabled:opacity-40 cursor-pointer"
                    title="Hapus soal"
                  >
                    <span className="material-symbols-outlined text-sm">delete</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1">
                    Teks Pertanyaan *
                  </label>
                  <input
                    type="text"
                    value={q.questionText}
                    onChange={(e) => updateQuestion(qIdx, { questionText: e.target.value })}
                    placeholder="What is the main idea of the passage?"
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 px-3 py-2 text-xs text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1">
                    Tag Kemampuan
                  </label>
                  <select
                    value={q.skillTag}
                    onChange={(e) => updateQuestion(qIdx, { skillTag: e.target.value })}
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 px-3 py-2 text-xs text-gray-900 dark:text-white"
                  >
                    {SKILL_SUGGESTIONS.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300">
                    Opsi Jawaban * (klik radio untuk kunci benar)
                  </label>
                  {q.options.length < 6 && (
                    <button
                      type="button"
                      onClick={() => addOption(qIdx)}
                      className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      + Tambah Opsi
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isKey = opt.trim().length > 0 && q.correctAnswer === opt;
                    return (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-q-${qIdx}`}
                          checked={isKey}
                          disabled={opt.trim().length === 0}
                          onChange={() => updateQuestion(qIdx, { correctAnswer: opt })}
                          title="Jadikan kunci jawaban"
                          className="accent-emerald-600 cursor-pointer"
                        />
                        <span className="font-mono text-xs font-bold text-gray-400 w-4">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                          placeholder={`Opsi ${String.fromCharCode(65 + optIdx)}`}
                          className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 px-3 py-1.5 text-xs text-gray-900 dark:text-white"
                        />
                        {q.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(qIdx, optIdx)}
                            className="p-1 text-gray-400 hover:text-red-500 cursor-pointer"
                            title="Hapus opsi"
                          >
                            <span className="material-symbols-outlined text-sm">close</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {nonEmptyOptions.length >= 2 && !nonEmptyOptions.includes(q.correctAnswer) && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                    Pilih salah satu opsi di atas sebagai kunci jawaban.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1">
                  Penjelasan (Bahasa Indonesia) *
                </label>
                <textarea
                  rows={2}
                  value={q.explanation}
                  onChange={(e) => updateQuestion(qIdx, { explanation: e.target.value })}
                  placeholder="Jelaskan mengapa jawaban tersebut benar..."
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 px-3 py-2 text-xs text-gray-900 dark:text-white"
                />
              </div>

              {mode === "reading" && (
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1">
                    Kutipan Bukti di Teks Bacaan (Opsional — untuk fitur Sorot Bukti)
                  </label>
                  <input
                    type="text"
                    value={q.evidenceQuote}
                    onChange={(e) => updateQuestion(qIdx, { evidenceQuote: e.target.value })}
                    placeholder="Salin potongan kalimat persis dari teks bacaan..."
                    className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-850 px-3 py-1.5 text-xs text-gray-900 dark:text-white"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
