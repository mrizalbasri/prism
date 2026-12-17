import type { TestQuestion as FullQuestion, TestSection as FullSection } from "./types";

export type TestSection = {
  section: "vocabulary" | "grammar" | "listening" | "reading" | "writing" | "speaking";
  questions: { id: string }[];
};

export const SECTION_LABELS: Record<TestSection["section"], string> = {
  vocabulary: "Tes Kosakata",
  grammar: "Tes Tata Bahasa",
  listening: "Pemahaman Mendengarkan",
  reading: "Pemahaman Membaca",
  writing: "Penulisan Esai Akademik",
  speaking: "Tes Berbicara",
};

export function formatExamClock(seconds: number): string {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export function extractReadingPassage(
  currentSection: FullSection | undefined
): string | null {
  if (!currentSection || currentSection.section !== "reading") return null;

  for (const question of currentSection.questions) {
    if (question.metadata?.passage) {
      return question.metadata.passage;
    }
  }

  for (const question of currentSection.questions) {
    const matches = [...question.prompt.matchAll(/"([^"]{50,})"/g)];
    if (matches.length > 0) return matches[0][1];
  }

  const firstQuestion = currentSection.questions[0];
  if (firstQuestion?.prompt.includes('"')) {
    const parts = firstQuestion.prompt.split('"');
    if (parts.length > 2) return parts[1];
  }

  return null;
}

export function cleanReadingPrompt(
  prompt: string,
  sectionType: FullSection["section"]
): string {
  if (sectionType !== "reading") return prompt;
  const lastQuoteIndex = prompt.lastIndexOf('"');
  if (lastQuoteIndex !== -1 && lastQuoteIndex < prompt.length - 1) {
    const cleaned = prompt.slice(lastQuoteIndex + 1).trim();
    return cleaned.replace(/^[\s\r\n\-\:\?]+/, "");
  }
  return prompt;
}

export function groupListeningQuestions(
  currentSection: FullSection | undefined
): { audioUrl: string; questions: FullQuestion[] }[] {
  if (!currentSection || currentSection.section !== "listening") return [];
  const groups: { audioUrl: string; questions: FullQuestion[] }[] = [];
  currentSection.questions.forEach((question) => {
    const audioUrl = question.metadata?.audioUrl || "";
    let group = groups.find((item) => item.audioUrl === audioUrl);
    if (!group) {
      group = { audioUrl, questions: [] };
      groups.push(group);
    }
    group.questions.push(question);
  });
  return groups;
}

export type SectionCompletionSummary = {
  section: TestSection["section"];
  label: string;
  answered: number;
  total: number;
  unanswered: number;
};

type BuildCompletionSummaryArgs = {
  sections: TestSection[];
  answers: Record<string, string>;
  writingResponse: string;
  speakingResponse: string;
  speakingAudioUrl: string | null;
  sectionLabels: Record<TestSection["section"], string>;
};

export function buildCompletionSummary({
  sections,
  answers,
  writingResponse,
  speakingResponse,
  speakingAudioUrl,
  sectionLabels,
}: BuildCompletionSummaryArgs): SectionCompletionSummary[] {
  return sections.map((section) => {
    if (section.section === "writing") {
      const answered = writingResponse.trim().length > 0 ? 1 : 0;
      return {
        section: section.section,
        label: sectionLabels[section.section],
        answered,
        total: 1,
        unanswered: 1 - answered,
      };
    }

    if (section.section === "speaking") {
      const answered = speakingResponse.trim().length > 0 || Boolean(speakingAudioUrl);
      return {
        section: section.section,
        label: sectionLabels[section.section],
        answered: answered ? 1 : 0,
        total: 1,
        unanswered: answered ? 0 : 1,
      };
    }

    const answered = section.questions.filter((question) => {
      const answer = answers[question.id];
      return answer !== undefined && answer !== null && answer.trim().length > 0;
    }).length;

    return {
      section: section.section,
      label: sectionLabels[section.section],
      answered,
      total: section.questions.length,
      unanswered: Math.max(section.questions.length - answered, 0),
    };
  });
}
