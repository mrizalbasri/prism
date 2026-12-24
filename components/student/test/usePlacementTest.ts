"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  buildCompletionSummary,
  cleanReadingPrompt,
  extractReadingPassage,
  formatExamClock,
  groupListeningQuestions,
  SECTION_LABELS,
} from "./testSummary";
import type { SaveStatus, TestSection as Section } from "./types";
import { useSectionTimer } from "./useSectionTimer";

export { formatExamClock, SECTION_LABELS };

type StatePayload = {
  attempt: {
    status: string;
    answers: Record<string, string>;
    writingResponse?: string;
    speakingResponse?: string;
    speakingAudioUrl?: string;
  } | null;
  sections: Section[];
  activeSectionIndex?: number;
  activeRemainingSeconds?: number | null;
};

type PersistResult = {
  ok: boolean;
  code?: string;
};

export function usePlacementTest() {
  const router = useRouter();
  const [sections, setSections] = useState<Section[]>([]);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [currentListeningGroupIdx, setCurrentListeningGroupIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [writingResponse, setWritingResponse] = useState("");
  const [speakingResponse, setSpeakingResponse] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [audioUrlState, setAudioUrlState] = useState<string | null>(null);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [warningCount, setWarningCount] = useState(0);
  const [showViolationModal, setShowViolationModal] = useState(false);
  const hasLoadedTestRef = useRef(false);
  const moveNextRef = useRef<((fromTimeout?: boolean) => Promise<void>) | null>(null);
  const { timeLeft, startTimer } = useSectionTimer(isUploadingAudio, () => {
    void moveNextRef.current?.(true);
  });

  const currentSection = sections[sectionIndex];
  const isLastSection = sectionIndex + 1 === sections.length;

  const [prevSectionIndex, setPrevSectionIndex] = useState(sectionIndex);
  if (sectionIndex !== prevSectionIndex) {
    setPrevSectionIndex(sectionIndex);
    setCurrentListeningGroupIdx(0);
  }

  const readingPassage = useMemo(
    () => extractReadingPassage(currentSection),
    [currentSection]
  );

  const listeningGroups = useMemo(
    () => groupListeningQuestions(currentSection),
    [currentSection]
  );

  const scrollToQuestion = useCallback(
    (index: number) => {
      if (currentSection?.section === "listening") {
        const targetQuestion = currentSection.questions[index];
        if (targetQuestion) {
          const groupIndex = listeningGroups.findIndex((group) =>
            group.questions.some((question) => question.id === targetQuestion.id)
          );
          if (groupIndex !== -1) {
            setCurrentListeningGroupIdx(groupIndex);
            setTimeout(() => {
              document
                .getElementById(`q-${index}`)
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 100);
            return;
          }
        }
      }

      document
        .getElementById(`q-${index}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [currentSection, listeningGroups]
  );

  useEffect(() => {
    async function bootstrap(): Promise<void> {
      try {
        const startRes = await fetch("/api/test/start", { method: "POST" });
        if (!startRes.ok) {
          if (startRes.status === 401) router.push("/login");
          const payload = (await startRes.json().catch(() => ({}))) as { error?: string };
          setError(payload.error || "Gagal memulai tes. Coba muat ulang halaman.");
          setIsLoading(false);
          return;
        }

        const stateRes = await fetch("/api/test/state");
        if (!stateRes.ok) {
          setError("Gagal memuat soal tes. Coba muat ulang halaman.");
          setIsLoading(false);
          return;
        }

        const data = (await stateRes.json()) as StatePayload;
        const activeIndex = data.activeSectionIndex ?? 0;
        setSections(data.sections);

        let dbAnswers = data.attempt?.answers ?? {};
        let dbWriting = data.attempt?.writingResponse ?? "";
        let dbSpeaking = data.attempt?.speakingResponse ?? "";
        let dbAudio = data.attempt?.speakingAudioUrl ?? null;

        try {
          const backupStr = localStorage.getItem("prism_test_backup");
          if (backupStr) {
            const backup = JSON.parse(backupStr);
            if (backup && typeof backup === "object") {
              dbAnswers = { ...dbAnswers, ...backup.answers };
              if (backup.writingResponse) dbWriting = backup.writingResponse;
              if (backup.speakingResponse) dbSpeaking = backup.speakingResponse;
              if (backup.speakingAudioUrl) dbAudio = backup.speakingAudioUrl;
            }
          }
        } catch (backupErr) {
          console.warn("Could not load local test backup:", backupErr);
        }

        setAnswers(dbAnswers);
        setWritingResponse(dbWriting);
        setSpeakingResponse(dbSpeaking);
        setAudioUrlState(dbAudio);
        setSectionIndex(activeIndex);

        const activeSecData = data.sections[activeIndex];
        const serverRemaining =
          data.activeRemainingSeconds ?? activeSecData?.remainingSeconds;
        const initialSeconds =
          typeof serverRemaining === "number"
            ? serverRemaining
            : (activeSecData?.durationMinutes ?? 0) * 60;
        startTimer(initialSeconds);

        hasLoadedTestRef.current = true;
        setSaveStatus("saved");
      } catch (err) {
        console.error("Test bootstrap error:", err);
        setError("Gagal memuat tes penempatan.");
      } finally {
        setIsLoading(false);
      }
    }

    void bootstrap();
  }, [router, startTimer]);

  useEffect(() => {
    if (isLoading || !currentSection || isSubmitting) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setWarningCount((prev) => {
          const nextCount = prev + 1;
          setShowViolationModal(true);

          void fetch("/api/test/log-violation", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              violationType: "TAB_SWITCH",
              section: currentSection.section,
              details: { warningCount: nextCount },
            }),
          }).catch(() => {});

          return nextCount;
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isLoading, currentSection, isSubmitting]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [sectionIndex]);

  useEffect(() => {
    if (isLoading || !currentSection) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      const message =
        "Progres ujian disimpan otomatis, tetapi berpindah halaman dapat mengganggu pengerjaan dan tercatat sebagai aktivitas keluar dari ujian.";
      event.returnValue = message;
      return message;
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isLoading, currentSection]);

  const progress = useMemo(() => {
    if (sections.length === 0) return 0;
    return Math.round(((sectionIndex + 1) / sections.length) * 100);
  }, [sectionIndex, sections.length]);

  const isSectionComplete = useMemo((): boolean => {
    if (!currentSection) return false;
    if (currentSection.section === "writing") {
      return writingResponse.trim().length > 0;
    }
    if (currentSection.section === "speaking") {
      return speakingResponse.trim().length > 0 || Boolean(audioUrlState);
    }

    return currentSection.questions.every((question) =>
      Boolean(answers[question.id]?.trim())
    );
  }, [
    currentSection,
    answers,
    writingResponse,
    speakingResponse,
    audioUrlState,
  ]);

  const currentSectionAnswerStats = useMemo(() => {
    if (!currentSection) {
      return { answered: 0, total: 0, firstUnansweredIndex: -1 };
    }

    if (currentSection.section === "writing") {
      const answered = writingResponse.trim().length > 0 ? 1 : 0;
      return { answered, total: 1, firstUnansweredIndex: answered ? -1 : 0 };
    }

    if (currentSection.section === "speaking") {
      const answered =
        speakingResponse.trim().length > 0 || Boolean(audioUrlState) ? 1 : 0;
      return { answered, total: 1, firstUnansweredIndex: answered ? -1 : 0 };
    }

    const firstUnansweredIndex = currentSection.questions.findIndex(
      (question) => !answers[question.id]?.trim()
    );
    const answered = currentSection.questions.filter((question) =>
      Boolean(answers[question.id]?.trim())
    ).length;
    return {
      answered,
      total: currentSection.questions.length,
      firstUnansweredIndex,
    };
  }, [
    answers,
    audioUrlState,
    currentSection,
    speakingResponse,
    writingResponse,
  ]);

  const handleAnswerChange = useCallback((questionId: string, value: string) => {
    setAnswers((previous) => ({ ...previous, [questionId]: value }));
  }, []);

  const persist = useCallback(
    async (
      sectionOverride?: Section["section"],
      isCompleted = false
    ): Promise<PersistResult> => {
      setSaveStatus("saving");
      setSaveError(null);

      try {
        const saveRes = await fetch("/api/test/save", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            answers,
            writingResponse,
            speakingResponse,
            speakingAudioUrl: audioUrlState,
            currentSection: sectionOverride ?? currentSection?.section,
            isCompleted,
          }),
        });

        if (!saveRes.ok) {
          const payload = (await saveRes.json().catch(() => ({}))) as {
            code?: string;
          };
          // A locked or timed-out section cannot accept late edits; do not mask it as a network error.
          if (payload.code === "TIMED_OUT" || payload.code === "COMPLETED") {
            try {
              localStorage.removeItem("prism_test_backup");
            } catch {}
            setSaveStatus("saved");
            return { ok: false, code: payload.code };
          }
          throw new Error("Save request failed");
        }

        try {
          localStorage.removeItem("prism_test_backup");
        } catch {}

        setSaveStatus("saved");
        return { ok: true };
      } catch (err) {
        console.error("Auto-save error:", err);
        setSaveStatus("error");
        setSaveError(
          "Jawaban disimpan lokal (offline). Cek koneksi internet Anda."
        );

        try {
          localStorage.setItem(
            "prism_test_backup",
            JSON.stringify({
              answers,
              writingResponse,
              speakingResponse,
              speakingAudioUrl: audioUrlState,
              updatedAt: Date.now(),
            })
          );
        } catch (backupErr) {
          console.error("Failed to save local backup:", backupErr);
        }
        return { ok: false };
      }
    },
    [
      answers,
      writingResponse,
      speakingResponse,
      audioUrlState,
      currentSection,
    ]
  );

  useEffect(() => {
    if (!hasLoadedTestRef.current || isLoading || !currentSection) return;

    setSaveStatus("idle");
    const timeoutId = window.setTimeout(() => {
      void persist(currentSection.section, false);
    }, 1200);

    return () => window.clearTimeout(timeoutId);
  }, [
    answers,
    writingResponse,
    speakingResponse,
    audioUrlState,
    currentSection,
    isLoading,
    persist,
  ]);

  const submitTest = useCallback(
    async (allowTimedOut = false): Promise<void> => {
      setIsSubmitting(true);
      setError(null);

      try {
        const saved = await persist(currentSection?.section, true);
        const canProceedAfterLock =
          allowTimedOut ||
          saved.code === "TIMED_OUT" ||
          saved.code === "COMPLETED";
        if (!saved.ok && !canProceedAfterLock) return;

        const submitRes = await fetch("/api/test/submit", { method: "POST" });
        if (!submitRes.ok) {
          setError("Gagal mensubmit tes.");
          return;
        }
        setIsSubmitModalOpen(false);
        router.push("/student/result");
      } catch (err) {
        console.error("Submit error:", err);
        setError("Gagal mengirimkan ujian.");
      } finally {
        setIsSubmitting(false);
      }
    },
    [currentSection, persist, router]
  );

  const moveNext = useCallback(
    async (fromTimeout = false): Promise<void> => {
      if (!currentSection) return;

      const nextIndex = sectionIndex + 1;
      const nextSection = sections[nextIndex];
      const saved = await persist(currentSection.section, true);
      const sectionAlreadyClosed =
        saved.code === "TIMED_OUT" || saved.code === "COMPLETED";

      if (!saved.ok && !fromTimeout && !sectionAlreadyClosed) {
        try {
          const backup = localStorage.getItem("prism_test_backup");
          if (!backup) return;
        } catch {
          return;
        }
      }

      if (!nextSection) {
        if (fromTimeout) {
          await submitTest(true);
          return;
        }

        setIsSubmitModalOpen(true);
        return;
      }

      setSectionIndex(nextIndex);
      startTimer((nextSection.durationMinutes ?? 0) * 60);
    },
    [currentSection, sectionIndex, sections, persist, startTimer, submitTest]
  );

  // The timer is created before moveNext, which restarts it for the next section.
  useLayoutEffect(() => {
    moveNextRef.current = moveNext;
  }, [moveNext]);

  const completionSummary = useMemo(
    () =>
      buildCompletionSummary({
        sections,
        answers,
        writingResponse,
        speakingResponse,
        speakingAudioUrl: audioUrlState,
        sectionLabels: SECTION_LABELS,
      }),
    [sections, answers, writingResponse, speakingResponse, audioUrlState]
  );

  const reviewFirstUnanswered = useCallback(() => {
    setIsSubmitModalOpen(false);
    if (currentSectionAnswerStats.firstUnansweredIndex >= 0) {
      scrollToQuestion(currentSectionAnswerStats.firstUnansweredIndex);
    }
  }, [currentSectionAnswerStats.firstUnansweredIndex, scrollToQuestion]);

  return {
    sections,
    sectionIndex,
    currentSection,
    isLastSection,
    currentListeningGroupIdx,
    setCurrentListeningGroupIdx,
    answers,
    handleAnswerChange,
    writingResponse,
    setWritingResponse,
    speakingResponse,
    setSpeakingResponse,
    timeLeft,
    isLoading,
    error,
    saveStatus,
    saveError,
    audioUrlState,
    setAudioUrlState,
    isUploadingAudio,
    setIsUploadingAudio,
    isSubmitModalOpen,
    setIsSubmitModalOpen,
    isSubmitting,
    warningCount,
    showViolationModal,
    setShowViolationModal,
    readingPassage,
    getCleanPrompt: cleanReadingPrompt,
    listeningGroups,
    scrollToQuestion,
    progress,
    isSectionComplete,
    currentSectionAnswerStats,
    persist,
    submitTest,
    moveNext,
    completionSummary,
    reviewFirstUnanswered,
  };
}
