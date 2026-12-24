import type { TestSection } from "./types";

export type SectionAnswers = {
  answers: Record<string, string>;
  writingResponse: string;
  speakingResponse: string;
  speakingAudioUrl: string | null;
};

export type PersistResult = {
  ok: boolean;
  code?: string;
};

/** Saves one section. A closed section returns its code; any other failure throws. */
export async function saveSection(
  section: TestSection["section"] | undefined,
  isCompleted: boolean,
  data: SectionAnswers
): Promise<PersistResult> {
  const response = await fetch("/api/test/save", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...data, currentSection: section, isCompleted }),
  });
  if (response.ok) return { ok: true };

  const { code } = (await response.json().catch(() => ({}))) as { code?: string };
  // A locked or timed-out section cannot accept late edits; do not mask it as a network error.
  if (code === "TIMED_OUT" || code === "COMPLETED") return { ok: false, code };
  throw new Error("Save request failed");
}
