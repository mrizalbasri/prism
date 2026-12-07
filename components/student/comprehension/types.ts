import type {
  ComprehensionReviewItem,
  KeyVocabularyItem,
  ListeningCategoryValue,
  PracticeLevel,
  ReadingCategoryValue,
  SanitizedComprehensionQuestion,
} from "@/lib/comprehension-practice";

export interface ReadingPassageSummary {
  id: string;
  title: string;
  description: string;
  category: ReadingCategoryValue;
  level: PracticeLevel;
  estimatedMinutes: number;
  questionCount: number;
  sessionCount: number;
  bestScore: number | null;
}

export interface ReadingPassageDetail {
  id: string;
  title: string;
  description: string;
  category: ReadingCategoryValue;
  level: PracticeLevel;
  passageText: string;
  estimatedMinutes: number;
  keyVocabulary: KeyVocabularyItem[];
  questions: SanitizedComprehensionQuestion[];
}

export interface ReadingSessionResult {
  id: string;
  passageId: string;
  title: string;
  level: PracticeLevel;
  category: ReadingCategoryValue;
  isPassageActive?: boolean;
  passageText: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSec: number;
  completedAt: string;
  reviewItems: ComprehensionReviewItem[];
}

export interface ListeningTrackSummary {
  id: string;
  title: string;
  description: string;
  category: ListeningCategoryValue;
  level: PracticeLevel;
  hasAudioFile: boolean;
  speakerVoice: string;
  estimatedMinutes: number;
  questionCount: number;
  sessionCount: number;
  bestScore: number | null;
}

export interface ListeningTrackDetail {
  id: string;
  title: string;
  description: string;
  category: ListeningCategoryValue;
  level: PracticeLevel;
  audioUrl: string | null;
  hasAudioFile: boolean;
  speakerVoice: string;
  estimatedMinutes: number;
  questions: SanitizedComprehensionQuestion[];
}

export interface ListeningSessionResult {
  id: string;
  trackId: string;
  title: string;
  level: PracticeLevel;
  category: ListeningCategoryValue;
  isTrackActive?: boolean;
  audioUrl: string | null;
  speakerVoice: string;
  transcript: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSec: number;
  completedAt: string;
  reviewItems: ComprehensionReviewItem[];
}

export interface ComprehensionHistoryItem {
  id: string;
  itemId: string;
  title: string;
  level: PracticeLevel;
  category: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSec: number;
  completedAt: string;
}
