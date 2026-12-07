"use client";

import { useState } from "react";
import {
  PRACTICE_LEVELS,
  PRACTICE_LEVEL_LABELS,
  READING_CATEGORIES,
  READING_CATEGORY_LABELS,
  type KeyVocabularyItem,
  type PracticeLevel,
  type ReadingCategoryValue,
} from "@/lib/comprehension-practice";
import { ComprehensionQuestionsEditor } from "@/components/admin/comprehension/ComprehensionQuestionsEditor";
import {
  createEmptyQuestionDraft,
  type AdminQuestionDraft,
  type AdminReadingPassage,
} from "@/components/admin/comprehension/types";

interface ReadingFormModalProps {
  initialData: AdminReadingPassage | null;
  onClose: () => void;
  onSaved: () => void;
}

export function ReadingFormModal({
  initialData,
  onClose,
  onSaved,
}: ReadingFormModalProps) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [category, setCategory] = useState<ReadingCategoryValue>(
    initialData?.category ?? "ACADEMIC"
  );
  const [level, setLevel] = useState<PracticeLevel>(initialData?.level ?? "INTERMEDIATE");
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    initialData?.estimatedMinutes ?? 5
  );
  const [passageText, setPassageText] = useState(initialData?.passageText ?? "");
  const [keyVocabulary, setKeyVocabulary] = useState<KeyVocabularyItem[]>(
    Array.isArray(initialData?.keyVocabulary) ? initialData.keyVocabulary : []
  );
  const [questions, setQuestions] = useState<AdminQuestionDraft[]>(
    initialData?.questions?.length
      ? initialData.questions.map((q) => ({
          questionText: q.questionText,
          options: q.options.length >= 2 ? q.options : ["", ""],
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          evidenceQuote: q.evidenceQuote ?? "",
          skillTag: q.skillTag ?? "Detail",
        }))
      : [createEmptyQuestionDraft()]
  );

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      const cleanedVocab = keyVocabulary.filter(
        (v) => v.term.trim().length > 0 && v.meaning.trim().length > 0
      );
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        level,
        estimatedMinutes: Number(estimatedMinutes) || 5,
        passageText: passageText.trim(),
        keyVocabulary: cleanedVocab.length > 0 ? cleanedVocab : null,
        questions: questions.map((q) => ({
          questionText: q.questionText.trim(),
          options: q.options.map((o) => o.trim()).filter((o) => o.length > 0),
          correctAnswer: q.correctAnswer.trim(),
          explanation: q.explanation.trim(),
          evidenceQuote: q.evidenceQuote.trim() || null,
          skillTag: q.skillTag.trim() || null,
        })),
      };

      const url = initialData
        ? `/api/admin/reading/${initialData.id}`
        : "/api/admin/reading";
      const method = initialData ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan paket bacaan");
      }

      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-200 dark:border-gray-700 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <h3 className="font-hanken text-lg font-bold text-gray-900 dark:text-white">
            {initialData ? "Edit Paket Reading Practice" : "Tambah Paket Reading Practice"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6 flex-1">
          {error && (
            <div className="rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 px-4 py-3 text-xs font-semibold text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                Judul Bacaan *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Urban Vertical Farming and Food Security"
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                Deskripsi Singkat *
              </label>
              <input
                type="text"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ringkasan topik bacaan dalam 1 kalimat..."
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                Level *
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as PracticeLevel)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white"
              >
                {PRACTICE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {PRACTICE_LEVEL_LABELS[lvl]} ({lvl})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Kategori *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReadingCategoryValue)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white"
                >
                  {READING_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {READING_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
                  Estimasi (mnt)
                </label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">
              Teks Bacaan *
            </label>
            <textarea
              rows={6}
              required
              value={passageText}
              onChange={(e) => setPassageText(e.target.value)}
              placeholder="Tulis paragraf teks bacaan bahasa Inggris di sini..."
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white leading-relaxed"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                Kosakata Kunci (Opsional)
              </label>
              <button
                type="button"
                onClick={() =>
                  setKeyVocabulary((prev) => [...prev, { term: "", meaning: "" }])
                }
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                + Tambah Kosakata
              </button>
            </div>
            {keyVocabulary.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  value={item.term}
                  onChange={(e) =>
                    setKeyVocabulary((prev) =>
                      prev.map((v, i) => (i === idx ? { ...v, term: e.target.value } : v))
                    )
                  }
                  placeholder="Istilah (English)"
                  className="sm:col-span-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-1.5 text-xs text-gray-900 dark:text-white"
                />
                <input
                  type="text"
                  value={item.meaning}
                  onChange={(e) =>
                    setKeyVocabulary((prev) =>
                      prev.map((v, i) =>
                        i === idx ? { ...v, meaning: e.target.value } : v
                      )
                    )
                  }
                  placeholder="Arti dalam Bahasa Indonesia"
                  className="sm:col-span-7 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-1.5 text-xs text-gray-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setKeyVocabulary((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="sm:col-span-1 text-red-500 hover:text-red-700 flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">delete</span>
                </button>
              </div>
            ))}
          </div>

          <ComprehensionQuestionsEditor
            mode="reading"
            questions={questions}
            onChange={setQuestions}
          />

          <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-xs font-bold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {isSaving ? "Menyimpan..." : initialData ? "Simpan Perubahan" : "Buat Paket Reading"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
