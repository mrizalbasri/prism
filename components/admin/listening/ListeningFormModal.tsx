"use client";

import { useEffect, useRef, useState } from "react";
import {
  LISTENING_CATEGORIES,
  LISTENING_CATEGORY_LABELS,
  MAX_TRANSCRIPT_LENGTH,
  PRACTICE_LEVELS,
  PRACTICE_LEVEL_LABELS,
  SPEAKER_VOICES,
  type ListeningCategoryValue,
  type PracticeLevel,
} from "@/lib/comprehension-practice";
import { ComprehensionQuestionsEditor } from "@/components/admin/comprehension/ComprehensionQuestionsEditor";
import {
  createEmptyQuestionDraft,
  type AdminListeningTrack,
  type AdminQuestionDraft,
} from "@/components/admin/comprehension/types";

interface ListeningFormModalProps {
  initialData: AdminListeningTrack | null;
  onClose: () => void;
  onSaved: () => void;
}

export function ListeningFormModal({
  initialData,
  onClose,
  onSaved,
}: ListeningFormModalProps) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [category, setCategory] = useState<ListeningCategoryValue>(
    initialData?.category ?? "DIALOGUE"
  );
  const [level, setLevel] = useState<PracticeLevel>(initialData?.level ?? "INTERMEDIATE");
  const [estimatedMinutes, setEstimatedMinutes] = useState(
    initialData?.estimatedMinutes ?? 5
  );
  const [audioUrl, setAudioUrl] = useState(initialData?.audioUrl ?? "");
  const [speakerVoice, setSpeakerVoice] = useState(
    initialData?.speakerVoice ?? "en_US-lessac-medium"
  );
  const [transcript, setTranscript] = useState(initialData?.transcript ?? "");
  const [questions, setQuestions] = useState<AdminQuestionDraft[]>(
    initialData?.questions?.length
      ? initialData.questions.map((q) => ({
          questionText: q.questionText,
          options: q.options.length >= 2 ? q.options : ["", ""],
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          evidenceQuote: "",
          skillTag: q.skillTag ?? "Detail",
        }))
      : [createEmptyQuestionDraft()]
  );

  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewAudioUrl, setPreviewAudioUrl] = useState<string | null>(null);
  const [previewNote, setPreviewNote] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewBlobRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewBlobRef.current) {
        URL.revokeObjectURL(previewBlobRef.current);
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleUploadFile = async (file: File) => {
    setIsUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengunggah audio");
      }
      setAudioUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah file audio");
    } finally {
      setIsUploading(false);
    }
  };

  const handlePreviewTts = async () => {
    const cleanText = transcript.trim();
    if (cleanText.length < 10) {
      setPreviewNote("Isi transkrip minimal 10 karakter untuk preview audio.");
      return;
    }
    setIsPreviewing(true);
    setPreviewNote(null);
    if (previewBlobRef.current) {
      URL.revokeObjectURL(previewBlobRef.current);
      previewBlobRef.current = null;
      setPreviewAudioUrl(null);
    }
    try {
      const qs = new URLSearchParams({ text: cleanText, voice: speakerVoice, speed: "1.0" });
      const res = await fetch(`/api/audio/tts?${qs.toString()}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        previewBlobRef.current = url;
        setPreviewAudioUrl(url);
        setPreviewNote("Preview Piper TTS siap diputar.");
        return;
      }
    } catch {
      // Fall back to browser speech synthesis below
    } finally {
      setIsPreviewing(false);
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "en-US";
      window.speechSynthesis.speak(utterance);
      setPreviewNote("AI Engine offline — memutar preview lewat suara browser.");
    } else {
      setPreviewNote("AI Engine offline dan suara browser tidak tersedia.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        category,
        level,
        estimatedMinutes: Number(estimatedMinutes) || 5,
        audioUrl: audioUrl.trim() || null,
        speakerVoice,
        transcript: transcript.trim(),
        questions: questions.map((q) => ({
          questionText: q.questionText.trim(),
          options: q.options.map((o) => o.trim()).filter((o) => o.length > 0),
          correctAnswer: q.correctAnswer.trim(),
          explanation: q.explanation.trim(),
          skillTag: q.skillTag.trim() || null,
        })),
      };

      const url = initialData
        ? `/api/admin/listening/${initialData.id}`
        : "/api/admin/listening";
      const method = initialData ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan paket audio");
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
            {initialData ? "Edit Paket Listening Practice" : "Tambah Paket Listening Practice"}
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
                Judul Track Audio *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Academic Advising: Choosing Elective Courses"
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
                placeholder="Ringkasan konteks audio dalam 1 kalimat..."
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
                  onChange={(e) => setCategory(e.target.value as ListeningCategoryValue)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2.5 text-sm text-gray-900 dark:text-white"
                >
                  {LISTENING_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {LISTENING_CATEGORY_LABELS[cat]}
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

          <div className="rounded-2xl border border-teal-200/70 dark:border-teal-500/20 bg-teal-50/40 dark:bg-teal-500/5 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="font-hanken text-xs font-bold text-gray-900 dark:text-white">
                  Sumber Audio (Opsional — Kosongkan untuk TTS Hybrid Otomatis)
                </h4>
                <p className="font-inter text-[11px] text-gray-500 dark:text-gray-400">
                  Unggah file MP3/WAV atau biarkan kosong agar sistem otomatis membacakan transkrip via Piper TTS / Browser.
                </p>
              </div>
              <label className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 self-start">
                <span className="material-symbols-outlined text-sm">upload</span>
                {isUploading ? "Mengunggah..." : "Unggah Audio"}
                <input
                  type="file"
                  accept="audio/*"
                  disabled={isUploading}
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadFile(f);
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1">
                  URL Audio Tersimpan (Opsional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={audioUrl}
                    onChange={(e) => setAudioUrl(e.target.value)}
                    placeholder="Kosongkan untuk TTS Hybrid"
                    className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-xs text-gray-900 dark:text-white"
                  />
                  {audioUrl && (
                    <button
                      type="button"
                      onClick={() => setAudioUrl("")}
                      className="px-2.5 py-1 rounded-xl bg-gray-200 dark:bg-gray-800 text-xs font-bold text-gray-600 dark:text-gray-300 cursor-pointer"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 dark:text-gray-300 mb-1">
                  Suara TTS Default
                </label>
                <select
                  value={speakerVoice}
                  onChange={(e) => setSpeakerVoice(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-xs text-gray-900 dark:text-white"
                >
                  {SPEAKER_VOICES.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {audioUrl && (
              <audio src={audioUrl} controls className="w-full h-9" />
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300">
                Transkrip Audio (Wajib — dipakai untuk TTS & Review Mahasiswa) *
              </label>
              <span
                className={`font-mono text-[11px] font-bold ${
                  transcript.length > MAX_TRANSCRIPT_LENGTH
                    ? "text-red-600"
                    : "text-gray-400"
                }`}
              >
                {transcript.length} / {MAX_TRANSCRIPT_LENGTH}
              </span>
            </div>
            <textarea
              rows={5}
              required
              maxLength={MAX_TRANSCRIPT_LENGTH}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Tulis skrip audio bahasa Inggris di sini..."
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white leading-relaxed"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isPreviewing || transcript.trim().length < 10}
                onClick={() => void handlePreviewTts()}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <span className="material-symbols-outlined text-sm">volume_up</span>
                {isPreviewing ? "Menyiapkan Preview..." : "Preview Suara Transkrip"}
              </button>
              {previewNote && (
                <span className="font-inter text-xs text-gray-500 dark:text-gray-400">
                  {previewNote}
                </span>
              )}
            </div>
            {previewAudioUrl && (
              <audio src={previewAudioUrl} controls className="w-full h-9 mt-2" />
            )}
          </div>

          <ComprehensionQuestionsEditor
            mode="listening"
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
              className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {isSaving
                ? "Menyimpan..."
                : initialData
                ? "Simpan Perubahan"
                : "Buat Paket Listening"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
