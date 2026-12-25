import type { TestSection } from "./types";

export type TestState = {
  attempt: {
    status: string;
    answers: Record<string, string>;
    writingResponse?: string;
    speakingResponse?: string;
    speakingAudioUrl?: string;
  } | null;
  /** Sections that have not been opened yet arrive without their questions. */
  sections: TestSection[];
  activeSectionIndex?: number;
  activeRemainingSeconds?: number | null;
};

/** Loads the running test, or returns null when the server cannot be reached. */
export async function fetchTestState(): Promise<TestState | null> {
  try {
    const response = await fetch("/api/test/state");
    return response.ok ? ((await response.json()) as TestState) : null;
  } catch {
    return null;
  }
}
