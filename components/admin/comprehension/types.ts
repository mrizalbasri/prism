import type {
  KeyVocabularyItem,
  ListeningCategoryValue,
  PracticeLevel,
  ReadingCategoryValue,
} from "@/lib/comprehension-practice";

export interface AdminQuestionDraft {
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  evidenceQuote: string;
  skillTag: string;
}

export interface AdminReadingPassage {
  id: string;
  title: string;
  description: string;
  category: ReadingCategoryValue;
  level: PracticeLevel;
  passageText: string;
  estimatedMinutes: number;
  keyVocabulary: KeyVocabularyItem[] | null;
  createdAt: string;
  questions: Array<{
    id: string;
    orderIndex: number;
    questionText: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    evidenceQuote: string | null;
    skillTag: string | null;
  }>;
  _count: {
    sessions: number;
    questions: number;
  };
}

export interface AdminListeningTrack {
  id: string;
  title: string;
  description: string;
  category: ListeningCategoryValue;
  level: PracticeLevel;
  audioUrl: string | null;
  transcript: string;
  speakerVoice: string;
  estimatedMinutes: number;
  createdAt: string;
  questions: Array<{
    id: string;
    orderIndex: number;
    questionText: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    skillTag: string | null;
  }>;
  _count: {
    sessions: number;
    questions: number;
  };
}

export function createEmptyQuestionDraft(): AdminQuestionDraft {
  return {
    questionText: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    explanation: "",
    evidenceQuote: "",
    skillTag: "Detail",
  };
}
