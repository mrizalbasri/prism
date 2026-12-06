"use client";

import type { RefObject } from "react";
import AiGeneratedQuestionsPreview from "./AiGeneratedQuestionsPreview";
import SectionDifficultyFields from "./SectionDifficultyFields";
import type {
  GeneratedQuestion,
  ListeningSourceType,
  QuestionSectionType,
} from "./types";

interface AiQuestionGeneratorFormProps {
  fixedSection?: QuestionSectionType;
  sectionType: QuestionSectionType;
  difficulty: string;
  listeningSourceType: ListeningSourceType;
  voiceOption: string;
  promptInput: string;
  isGenerating: boolean;
  generatedQuestions: GeneratedQuestion[];
  generatedAudioUrl: string | null;
  previewRef: RefObject<HTMLDivElement | null>;
  onSectionTypeChange: (value: QuestionSectionType) => void;
  onDifficultyChange: (value: string) => void;
  onListeningSourceTypeChange: (value: ListeningSourceType) => void;
  onVoiceOptionChange: (value: string) => void;
  onPromptInputChange: (value: string) => void;
  onClose: () => void;
  onGenerate: () => void;
  onClearDraft: () => void;
  onSaveAll: () => void;
}

export default function AiQuestionGeneratorForm({
  fixedSection,
  sectionType,
  difficulty,
  listeningSourceType,
  voiceOption,
  promptInput,
  isGenerating,
  generatedQuestions,
  generatedAudioUrl,
  previewRef,
  onSectionTypeChange,
  onDifficultyChange,
  onListeningSourceTypeChange,
  onVoiceOptionChange,
  onPromptInputChange,
  onClose,
  onGenerate,
  onClearDraft,
  onSaveAll,
}: AiQuestionGeneratorFormProps) {
  return (
    <div className="p-6 space-y-6">
      <SectionDifficultyFields
        fixedSection={fixedSection}
        sectionType={sectionType}
        difficulty={difficulty}
        onSectionTypeChange={onSectionTypeChange}
        onDifficultyChange={onDifficultyChange}
      />

      {sectionType === "LISTENING" && (
        <div className="space-y-2 text-left mb-4">
          <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
            Sumber Audio
          </label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
              <input
                type="radio"
                checked={listeningSourceType === "URL"}
                onChange={() => onListeningSourceTypeChange("URL")}
                className="accent-blue-600"
              />
              Gunakan Audio URL yang sudah ada
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
              <input
                type="radio"
                checked={listeningSourceType === "SCRIPT"}
                onChange={() => onListeningSourceTypeChange("SCRIPT")}
                className="accent-blue-600"
              />
              Ketik Naskah (Generate Suara AI)
            </label>
          </div>
        </div>
      )}

      {sectionType === "LISTENING" && listeningSourceType === "SCRIPT" && (
        <div className="space-y-2 text-left mb-4">
          <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
            Pilih Pengisi Suara (Accent & Speaker)
          </label>
          <select
            value={voiceOption}
            onChange={(e) => onVoiceOptionChange(e.target.value)}
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white"
          >
            <option value="edge-tts/en-US-GuyNeural">Laki-laki (Amerika) - Guy</option>
            <option value="edge-tts/en-US-JennyNeural">Perempuan (Amerika) - Jenny</option>
            <option value="edge-tts/en-GB-RyanNeural">Laki-laki (Inggris / UK) - Ryan</option>
            <option value="edge-tts/en-GB-SoniaNeural">Perempuan (Inggris / UK) - Sonia</option>
            <option value="edge-tts/en-AU-WilliamNeural">Laki-laki (Australia) - William</option>
            <option value="edge-tts/en-AU-NatashaNeural">Perempuan (Australia) - Natasha</option>
          </select>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">
          {sectionType === "LISTENING"
            ? listeningSourceType === "URL"
              ? "Audio URL & Konteks Dialog"
              : "Ketik Percakapan/Monolog Akademik (Bhs Inggris)"
            : sectionType === "READING"
            ? "Teks Bacaan Akademik / Artikel (Bhs Inggris)"
            : "Topik atau Tema Spesifik Soal"}
        </label>
        <textarea
          value={promptInput}
          onChange={(e) => onPromptInputChange(e.target.value)}
          placeholder={
            sectionType === "LISTENING"
              ? listeningSourceType === "URL"
                ? "Masukkan alamat audio URL (misal: /audio/lecture1.mp3) lalu deskripsikan topiknya di sini..."
                : "Ketik teks dialog/monolog kuliah akademik di sini. AI akan menghasilkan file audio suara robot secara otomatis."
              : sectionType === "READING"
              ? "Masukkan satu naskah cerita/bacaan komprehensif di sini..."
              : "Misal: Perjalanan liburan, istilah hukum bisnis, dll..."
          }
          className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 text-xs font-semibold focus:outline-none focus:border-blue-500 text-gray-900 dark:text-white h-36 resize-none leading-relaxed"
        />
        <span className="text-[10px] text-gray-450 dark:text-gray-500 block leading-normal">
          {sectionType === "LISTENING" && listeningSourceType === "SCRIPT"
            ? "✨ Ketik script dialog (misal: 'Professor: Hello class...'). Sistem otomatis akan mengonversi teks ini menjadi file audio pengucap native speaker beraksen pilihan Anda (.mp3) lewat Edge TTS."
            : "💡 Gunakan petunjuk detail dalam bahasa Inggris atau Indonesia. AI akan menghasilkan paket berisi 3 hingga 5 soal pilihan ganda sekaligus."}
        </span>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-150 dark:border-gray-700">
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2.5 text-xs font-bold text-gray-550 dark:text-gray-350 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer bg-transparent border-0"
        >
          Batal
        </button>
        <button
          type="button"
          disabled={isGenerating}
          onClick={onGenerate}
          className="bg-blue-600 hover:bg-blue-700 text-white font-hanken font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 hover:shadow-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer border-0"
        >
          {isGenerating ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Membuat Soal AI...
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-sm">smart_toy</span>
              Generate Soal
            </>
          )}
        </button>
      </div>

      <AiGeneratedQuestionsPreview
        previewRef={previewRef}
        questions={generatedQuestions}
        generatedAudioUrl={generatedAudioUrl}
        onClearDraft={onClearDraft}
        onSaveAll={onSaveAll}
      />
    </div>
  );
}
