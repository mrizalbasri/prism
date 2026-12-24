import { groupByPassage, splitReadingQuestion } from "@/lib/reading-passage";
import type { ReadingGroup, TestQuestion as FullQuestion, TestSection as FullSection } from "./types";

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

export function groupReadingQuestions(currentSection: FullSection | undefined): ReadingGroup[] {
  if (currentSection?.section !== "reading") return [];

  const questions = currentSection.questions.map((question, index) => {
    const { passage, question: prompt } = splitReadingQuestion(question.prompt, question.metadata?.passage);
    return { ...question, prompt, passage, index };
  });
  // Tests started before every question carried its passage only have one to show.
  const fallback = questions.find((question) => question.passage)?.passage ?? null;
  return groupByPassage(questions, (question) => question.passage ?? fallback).map(
    ({ passage, items }) => ({ passage, questions: items })
  );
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
