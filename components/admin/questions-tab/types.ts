import type { QuestionRow, QuestionSectionType } from "../question-form/types";

export type { QuestionRow, QuestionSectionType };

export interface ListeningAudioGroup {
  audioUrl: string;
  difficulty: string;
  topic: string;
  questions: QuestionRow[];
}
