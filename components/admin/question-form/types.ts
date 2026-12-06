export type QuestionSectionType = "VOCABULARY" | "GRAMMAR" | "LISTENING" | "READING";

export type ListeningSourceType = "URL" | "SCRIPT";

export type QuestionRow = {
  id: string;
  sectionType: string;
  difficulty: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string | null;
  metadata?: {
    audioUrl?: string;
  } | null;
};

export type GeneratedQuestion = {
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  sectionType: string;
  difficulty: string;
  metadata?: {
    audioUrl?: string;
    generatedBy?: string;
  };
};
