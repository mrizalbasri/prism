import { z } from "zod";
import { arrangeOptions } from "@/lib/arrange-options";

export const PRACTICE_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;
export type PracticeLevel = (typeof PRACTICE_LEVELS)[number];

export const READING_CATEGORIES = [
  "ACADEMIC",
  "CAMPUS",
  "SCIENCE",
  "TECHNOLOGY",
  "BUSINESS",
] as const;
export type ReadingCategoryValue = (typeof READING_CATEGORIES)[number];

export const LISTENING_CATEGORIES = [
  "LECTURE",
  "DIALOGUE",
  "CAMPUS_ANNOUNCEMENT",
  "INTERVIEW",
] as const;
export type ListeningCategoryValue = (typeof LISTENING_CATEGORIES)[number];

export const PRACTICE_LEVEL_LABELS: Record<PracticeLevel, string> = {
  BEGINNER: "Pemula",
  INTERMEDIATE: "Menengah",
  ADVANCED: "Lanjutan",
};

export const READING_CATEGORY_LABELS: Record<ReadingCategoryValue, string> = {
  ACADEMIC: "Akademik",
  CAMPUS: "Kehidupan Kampus",
  SCIENCE: "Sains",
  TECHNOLOGY: "Teknologi",
  BUSINESS: "Bisnis",
};

export const LISTENING_CATEGORY_LABELS: Record<ListeningCategoryValue, string> = {
  LECTURE: "Kuliah Singkat",
  DIALOGUE: "Dialog",
  CAMPUS_ANNOUNCEMENT: "Pengumuman Kampus",
  INTERVIEW: "Wawancara",
};

export const SPEAKER_VOICES = [
  { value: "en_US-lessac-medium", label: "US English (Lessac - Netral)" },
  { value: "en_US-amy-medium", label: "US English (Amy - Wanita)" },
  { value: "en_US-ryan-medium", label: "US English (Ryan - Pria)" },
  { value: "en_GB-alan-medium", label: "UK English (Alan - Pria)" },
] as const;

export const MAX_TRANSCRIPT_LENGTH = 2000;

export interface KeyVocabularyItem {
  term: string;
  meaning: string;
}

export interface SanitizedComprehensionQuestion {
  id: string;
  orderIndex: number;
  questionText: string;
  options: string[];
  skillTag: string | null;
}

export interface GradableComprehensionQuestion {
  id: string;
  orderIndex: number;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  evidenceQuote?: string | null;
  skillTag?: string | null;
}

export interface ComprehensionReviewItem {
  questionId: string;
  orderIndex: number;
  questionText: string;
  options: string[];
  selectedOption: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  evidenceQuote: string | null;
  skillTag: string | null;
}

export interface ComprehensionGradeResult {
  score: number;
  correctCount: number;
  totalQuestions: number;
  reviewItems: ComprehensionReviewItem[];
}

export function isValidPracticeAudioUrl(value: string | null | undefined): boolean {
  if (value === null || value === undefined || value.trim() === "") {
    return true;
  }
  const trimmed = value.trim();
  if (trimmed.startsWith("//")) {
    return false;
  }
  if (trimmed.startsWith("/uploads/")) {
    return !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const keyVocabularyItemSchema = z.object({
  term: z.string().trim().min(1, "Istilah kosakata wajib diisi").max(80),
  meaning: z.string().trim().min(1, "Arti kosakata wajib diisi").max(200),
});

const baseQuestionInputSchema = z
  .object({
    questionText: z.string().trim().min(5, "Pertanyaan minimal 5 karakter").max(600),
    options: z
      .array(z.string().trim().min(1, "Opsi jawaban tidak boleh kosong").max(300))
      .min(2, "Minimal 2 opsi jawaban")
      .max(6, "Maksimal 6 opsi jawaban"),
    correctAnswer: z.string().trim().min(1, "Kunci jawaban wajib dipilih"),
    explanation: z.string().trim().min(5, "Penjelasan minimal 5 karakter").max(1000),
    skillTag: z.string().trim().max(80).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    const uniqueOptions = new Set(data.options);
    if (uniqueOptions.size !== data.options.length) {
      ctx.addIssue({
        code: "custom",
        path: ["options"],
        message: "Opsi jawaban tidak boleh duplikat",
      });
    }
    if (!data.options.includes(data.correctAnswer)) {
      ctx.addIssue({
        code: "custom",
        path: ["correctAnswer"],
        message: "Kunci jawaban harus sesuai dengan salah satu opsi",
      });
    }
  });

export const readingQuestionInputSchema = baseQuestionInputSchema.safeExtend({
  evidenceQuote: z.string().trim().max(500).optional().nullable(),
});

export const listeningQuestionInputSchema = baseQuestionInputSchema;

export const readingPassageAdminSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(150),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(400),
  category: z.enum(READING_CATEGORIES),
  level: z.enum(PRACTICE_LEVELS),
  passageText: z.string().trim().min(40, "Teks bacaan minimal 40 karakter").max(12000),
  estimatedMinutes: z.coerce.number().int().min(1).max(60).default(5),
  keyVocabulary: z.array(keyVocabularyItemSchema).max(20).optional().nullable(),
  questions: z
    .array(readingQuestionInputSchema)
    .min(1, "Minimal 1 pertanyaan")
    .max(20, "Maksimal 20 pertanyaan"),
});

export const listeningTrackAdminSchema = z.object({
  title: z.string().trim().min(3, "Judul minimal 3 karakter").max(150),
  description: z.string().trim().min(5, "Deskripsi minimal 5 karakter").max(400),
  category: z.enum(LISTENING_CATEGORIES),
  level: z.enum(PRACTICE_LEVELS),
  audioUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null))
    .refine((v) => isValidPracticeAudioUrl(v), {
      message: "URL audio harus berupa path /uploads/... atau URL http(s) yang valid",
    }),
  transcript: z
    .string()
    .trim()
    .min(20, "Transkrip minimal 20 karakter")
    .max(MAX_TRANSCRIPT_LENGTH, `Transkrip maksimal ${MAX_TRANSCRIPT_LENGTH} karakter agar kompatibel dengan Piper TTS`),
  speakerVoice: z.string().trim().min(1).max(100).default("en_US-lessac-medium"),
  estimatedMinutes: z.coerce.number().int().min(1).max(60).default(5),
  questions: z
    .array(listeningQuestionInputSchema)
    .min(1, "Minimal 1 pertanyaan")
    .max(20, "Maksimal 20 pertanyaan"),
});

export const readingSubmitSchema = z.object({
  passageId: z.string().trim().min(1, "passageId wajib diisi"),
  answers: z.record(z.string().min(1).max(100), z.string().min(1).max(500)),
  durationSec: z.coerce.number().int().min(0).max(7200).default(0),
});

export const listeningSubmitSchema = z.object({
  trackId: z.string().trim().min(1, "trackId wajib diisi"),
  answers: z.record(z.string().min(1).max(100), z.string().min(1).max(500)),
  durationSec: z.coerce.number().int().min(0).max(7200).default(0),
});

export function stripReadingQuestionAnswers(
  questions: Array<{
    id: string;
    orderIndex: number;
    questionText: string;
    options: string[];
    skillTag?: string | null;
  }>
): SanitizedComprehensionQuestion[] {
  return [...questions]
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((q) => ({
      id: q.id,
      orderIndex: q.orderIndex,
      questionText: q.questionText,
      options: arrangeOptions(q.options, q.id),
      skillTag: q.skillTag ?? null,
    }));
}

export function stripListeningQuestionAnswers(
  questions: Array<{
    id: string;
    orderIndex: number;
    questionText: string;
    options: string[];
    skillTag?: string | null;
  }>
): SanitizedComprehensionQuestion[] {
  return stripReadingQuestionAnswers(questions);
}

export class ComprehensionSubmissionError extends Error {
  readonly status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "ComprehensionSubmissionError";
    this.status = status;
  }
}

export function gradeComprehensionSubmission(
  questions: GradableComprehensionQuestion[],
  answers: Record<string, string>
): ComprehensionGradeResult {
  if (questions.length === 0) {
    throw new ComprehensionSubmissionError("Paket latihan belum memiliki pertanyaan", 400);
  }

  const ordered = [...questions].sort((a, b) => a.orderIndex - b.orderIndex);
  const validQuestionIds = new Set(ordered.map((q) => q.id));

  for (const submittedId of Object.keys(answers)) {
    if (!validQuestionIds.has(submittedId)) {
      throw new ComprehensionSubmissionError(
        `Pertanyaan tidak dikenali dalam paket ini: ${submittedId}`,
        400
      );
    }
  }

  const missingIds = ordered.filter((q) => !answers[q.id]?.trim()).map((q) => q.id);
  if (missingIds.length > 0) {
    throw new ComprehensionSubmissionError(
      `Semua pertanyaan harus dijawab sebelum mengumpulkan (${missingIds.length} nomor belum dijawab)`,
      400
    );
  }

  let correctCount = 0;
  const reviewItems: ComprehensionReviewItem[] = ordered.map((q) => {
    const selectedOption = answers[q.id];
    const isCorrect = selectedOption === q.correctAnswer;
    if (isCorrect) {
      correctCount += 1;
    }
    return {
      questionId: q.id,
      orderIndex: q.orderIndex,
      questionText: q.questionText,
      options: arrangeOptions(q.options, q.id),
      selectedOption,
      correctAnswer: q.correctAnswer,
      isCorrect,
      explanation: q.explanation,
      evidenceQuote: q.evidenceQuote ?? null,
      skillTag: q.skillTag ?? null,
    };
  });

  const totalQuestions = ordered.length;
  const score = Math.round((correctCount / totalQuestions) * 1000) / 10;

  return {
    score,
    correctCount,
    totalQuestions,
    reviewItems,
  };
}
