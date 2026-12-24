"use client";

import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import AiQuestionGeneratorForm from "./question-form/AiQuestionGeneratorForm";
import ManualQuestionForm from "./question-form/ManualQuestionForm";
import type {
  GeneratedQuestion,
  ListeningSourceType,
  QuestionRow,
  QuestionSectionType,
} from "./question-form/types";
import {
  validateAiPromptInput,
  validateManualQuestionForm,
} from "./question-form/validation";

interface QuestionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  fixedSection?: QuestionSectionType;
  editingQuestion: QuestionRow | null;
  onSaveSuccess: () => void;
  initialAudioUrl?: string;
  initialDifficulty?: string;
}

export default function QuestionFormModal({
  isOpen,
  onClose,
  fixedSection,
  editingQuestion,
  onSaveSuccess,
  initialAudioUrl = "",
  initialDifficulty = "EASY",
}: QuestionFormModalProps) {
  const [mounted] = useState(() => typeof window !== "undefined");

  const [formSectionType, setFormSectionType] = useState<QuestionSectionType>(
    editingQuestion
      ? (editingQuestion.sectionType as QuestionSectionType)
      : fixedSection || "VOCABULARY"
  );
  const [formDifficulty, setFormDifficulty] = useState(
    editingQuestion ? editingQuestion.difficulty : initialDifficulty
  );
  const [formQuestionText, setFormQuestionText] = useState(
    editingQuestion ? editingQuestion.questionText : ""
  );
  const [formOptions, setFormOptions] = useState<string[]>(
    editingQuestion ? [...editingQuestion.options] : ["", "", "", ""]
  );
  const [formCorrectAnswer, setFormCorrectAnswer] = useState(
    editingQuestion ? editingQuestion.correctAnswer : ""
  );
  const [formExplanation, setFormExplanation] = useState(
    editingQuestion ? editingQuestion.explanation || "" : ""
  );
  const [formAudioUrl, setFormAudioUrl] = useState(
    editingQuestion ? editingQuestion.metadata?.audioUrl || "" : initialAudioUrl
  );

  const [modalMode, setModalMode] = useState<"MANUAL" | "AI">("MANUAL");
  const [formPromptInput, setFormPromptInput] = useState("");
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiGeneratedQuestions, setAiGeneratedQuestions] = useState<GeneratedQuestion[]>([]);
  const [listeningSourceType, setListeningSourceType] = useState<ListeningSourceType>("URL");
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [voiceOption, setVoiceOption] = useState("edge-tts/en-US-GuyNeural");

  const previewRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !mounted) return null;

  async function handleSaveQuestion(e: React.FormEvent) {
    e.preventDefault();

    const validationError = validateManualQuestionForm({
      questionText: formQuestionText,
      options: formOptions,
      correctAnswer: formCorrectAnswer,
    });
    if (validationError) {
      alert(validationError);
      return;
    }

    const payload = {
      sectionType: formSectionType,
      difficulty: formDifficulty,
      questionText: formQuestionText,
      options: formOptions,
      correctAnswer: formCorrectAnswer,
      explanation: formExplanation || null,
      metadata: formSectionType === "LISTENING" ? { audioUrl: formAudioUrl } : undefined,
    };

    try {
      const res = editingQuestion
        ? await fetch(`/api/admin/questions/${editingQuestion.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/admin/questions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      if (res.ok) {
        alert(editingQuestion ? "Soal berhasil diperbarui!" : "Soal baru berhasil ditambahkan!");
        onSaveSuccess();
        onClose();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "Gagal menyimpan soal.");
      }
    } catch (err) {
      console.error("Save question error:", err);
      alert("Terjadi kesalahan sistem saat menyimpan soal.");
    }
  }

  async function handleGenerateAIQuestions() {
    const promptError = validateAiPromptInput(
      formPromptInput,
      formSectionType,
      listeningSourceType
    );
    if (promptError) {
      alert(promptError);
      return;
    }

    setIsAiGenerating(true);
    setAiGeneratedQuestions([]);
    setGeneratedAudioUrl(null);
    try {
      const res = await fetch("/api/admin/questions/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionType: formSectionType,
          difficulty: formDifficulty,
          promptInput: formPromptInput,
          listeningSourceType: formSectionType === "LISTENING" ? listeningSourceType : undefined,
          voiceOption:
            formSectionType === "LISTENING" && listeningSourceType === "SCRIPT"
              ? voiceOption
              : undefined,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiGeneratedQuestions(data.questions || []);
        if (data.audioUrl) {
          setGeneratedAudioUrl(data.audioUrl);
        }
        setTimeout(() => {
          previewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "Gagal membuat soal dengan AI.");
      }
    } catch (err) {
      console.error("AI generator error:", err);
      alert("Terjadi kesalahan sistem saat menghubungi AI.");
    } finally {
      setIsAiGenerating(false);
    }
  }

  async function handleSaveAIQuestions() {
    if (aiGeneratedQuestions.length === 0) return;

    try {
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aiGeneratedQuestions),
      });

      if (res.ok) {
        alert(`${aiGeneratedQuestions.length} soal AI berhasil disimpan ke database!`);
        onSaveSuccess();
        onClose();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(errData.error || "Gagal menyimpan soal AI.");
      }
    } catch (err) {
      console.error("Save AI questions error:", err);
      alert("Terjadi kesalahan sistem saat menyimpan soal AI.");
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/40 dark:bg-slate-950/60 backdrop-blur-md transition-opacity"
      />

      <div className="flex min-h-full items-center justify-center py-8 px-4 relative pointer-events-none animate-fadeIn">
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-gray-850 rounded-3xl shadow-xl border border-gray-150 dark:border-gray-700 max-w-2xl w-full overflow-hidden pointer-events-auto relative"
        >
          <div className="p-6 border-b border-gray-150 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/20">
            <h2 className="font-hanken text-lg font-bold text-gray-900 dark:text-white">
              {editingQuestion ? "Edit Soal" : "Tambah Soal Baru"}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 bg-transparent border-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
          </div>

          {!editingQuestion && (
            <div className="flex border-b border-gray-150 dark:border-gray-700 bg-gray-50/20 dark:bg-gray-900/10 px-6">
              <button
                type="button"
                onClick={() => setModalMode("MANUAL")}
                className={`px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer bg-transparent border-0 ${
                  modalMode === "MANUAL"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400 font-extrabold"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Input Manual
              </button>
              <button
                type="button"
                onClick={() => setModalMode("AI")}
                className={`px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer bg-transparent border-0 ${
                  modalMode === "AI"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400 font-extrabold"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Generate dengan AI
              </button>
            </div>
          )}

          {modalMode === "AI" && !editingQuestion ? (
            <AiQuestionGeneratorForm
              fixedSection={fixedSection}
              sectionType={formSectionType}
              difficulty={formDifficulty}
              listeningSourceType={listeningSourceType}
              voiceOption={voiceOption}
              promptInput={formPromptInput}
              isGenerating={isAiGenerating}
              generatedQuestions={aiGeneratedQuestions}
              generatedAudioUrl={generatedAudioUrl}
              previewRef={previewRef}
              onSectionTypeChange={setFormSectionType}
              onDifficultyChange={setFormDifficulty}
              onListeningSourceTypeChange={setListeningSourceType}
              onVoiceOptionChange={setVoiceOption}
              onPromptInputChange={setFormPromptInput}
              onClose={onClose}
              onGenerate={() => void handleGenerateAIQuestions()}
              onClearDraft={() => setAiGeneratedQuestions([])}
              onSaveAll={() => void handleSaveAIQuestions()}
            />
          ) : (
            <ManualQuestionForm
              fixedSection={fixedSection}
              sectionType={formSectionType}
              difficulty={formDifficulty}
              audioUrl={formAudioUrl}
              questionText={formQuestionText}
              options={formOptions}
              correctAnswer={formCorrectAnswer}
              explanation={formExplanation}
              onSectionTypeChange={setFormSectionType}
              onDifficultyChange={setFormDifficulty}
              onAudioUrlChange={setFormAudioUrl}
              onQuestionTextChange={setFormQuestionText}
              onOptionsChange={setFormOptions}
              onCorrectAnswerChange={setFormCorrectAnswer}
              onExplanationChange={setFormExplanation}
              onClose={onClose}
              onSubmit={(e) => void handleSaveQuestion(e)}
            />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
