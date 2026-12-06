import type { ListeningSourceType, QuestionSectionType } from "./types";

export function validateManualQuestionForm(params: {
  questionText: string;
  options: string[];
  correctAnswer: string;
}): string | null {
  if (!params.questionText.trim()) {
    return "Teks soal tidak boleh kosong.";
  }

  if (params.options.some((opt) => !opt.trim())) {
    return "Semua 4 pilihan jawaban harus diisi.";
  }

  if (!params.correctAnswer.trim()) {
    return "Silakan pilih kunci jawaban.";
  }

  return null;
}

export function validateAiPromptInput(
  promptInput: string,
  sectionType: QuestionSectionType,
  listeningSourceType: ListeningSourceType
): string | null {
  if (promptInput.trim()) {
    return null;
  }

  if (sectionType === "LISTENING") {
    return listeningSourceType === "URL"
      ? "Silakan masukkan Audio URL terlebih dahulu."
      : "Silakan masukkan topik atau naskah teks terlebih dahulu.";
  }

  if (sectionType === "READING") {
    return "Silakan masukkan teks bacaan atau topik terlebih dahulu.";
  }

  return "Silakan masukkan topik / tema terlebih dahulu.";
}
