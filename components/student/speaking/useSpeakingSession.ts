"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Session, SpeakingScenario } from "./types";
import {
  CONVERSATION_SUBMIT_MESSAGES,
  formatSpeakingTime,
  isRecorderActive,
  mapSpeakingSessions,
  PREPARE_RECORDING_ERROR_MESSAGE,
  READ_ALONG_SUBMIT_MESSAGES,
  type SubmitMessages,
  type SubmitPayload,
} from "./speakingSessionUtils";
import { useSpeakingRecorder } from "./useSpeakingRecorder";

export { formatSpeakingTime, mapSpeakingSessions };

type UseSpeakingSessionOptions = {
  onSessionsUpdated: (sessions: Session[]) => void;
};

export function useSpeakingSession({
  onSessionsUpdated,
}: UseSpeakingSessionOptions) {
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<Session | null>(null);

  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const submittingRef = useRef(false);
  const activeSessionIdRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const operationRef = useRef(0);
  const historyRequestRef = useRef(0);

  const {
    transcript,
    updateTranscript,
    transcriptRef,
    isRecording,
    isPaused,
    recordingTime,
    audioUrlState,
    latestAudioUrlRef,
    isUploadingAudio,
    recordingRef,
    toggleRecording,
    stopRecording,
    discardRecordingSession,
    resetRecorderState,
  } = useSpeakingRecorder({
    mountedRef,
    submittingRef,
    onError: setActionError,
  });

  const isOperationActive = (op: number) =>
    mountedRef.current && operationRef.current === op;

  function finishSubmittingForOp(op: number) {
    if (!isOperationActive(op)) return;
    submittingRef.current = false;
    setIsSubmitting(false);
  }

  const invalidateActiveSession = useCallback(() => {
    operationRef.current += 1;
    activeSessionIdRef.current = null;
    submittingRef.current = false;
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    discardRecordingSession(recordingRef.current);
  }, [discardRecordingSession, recordingRef]);

  const refreshHistory = useCallback(async () => {
    const reqId = ++historyRequestRef.current;
    try {
      const historyRes = await fetch("/api/speaking/sessions");
      if (
        !mountedRef.current ||
        historyRequestRef.current !== reqId ||
        !historyRes.ok
      ) {
        return;
      }
      const historyData = await historyRes.json();
      if (!mountedRef.current || historyRequestRef.current !== reqId) return;
      onSessionsUpdated(mapSpeakingSessions(historyData.sessions || []));
    } catch (historyErr) {
      if (!mountedRef.current || historyRequestRef.current !== reqId) return;
      console.error("Error refreshing speaking history:", historyErr);
    }
  }, [onSessionsUpdated]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      historyRequestRef.current += 1;
      invalidateActiveSession();
    };
  }, [invalidateActiveSession]);

  async function submitAndPoll(
    op: number,
    payload: SubmitPayload,
    messages: SubmitMessages
  ) {
    if (!isOperationActive(op)) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/speaking/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!isOperationActive(op)) return;

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        if (!isOperationActive(op)) return;
        setActionError(errorData.error || messages.failedRequest);
        finishSubmittingForOp(op);
        return;
      }

      const data = await res.json();
      if (!isOperationActive(op)) return;

      const sessionId: string | undefined = data.session?.id;
      if (!sessionId) {
        setActionError(
          "Pengiriman diterima, tetapi ID evaluasi tidak tersedia. Silakan cek Riwayat."
        );
        finishSubmittingForOp(op);
        return;
      }

      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
        pollIntervalRef.current = null;
      }
      activeSessionIdRef.current = sessionId;

      const intervalId = setInterval(async () => {
        const stopThisInterval = () => {
          clearInterval(intervalId);
          if (pollIntervalRef.current === intervalId) {
            pollIntervalRef.current = null;
          }
        };
        const abortIfStale = () => {
          if (
            isOperationActive(op) &&
            activeSessionIdRef.current === sessionId
          ) {
            return false;
          }
          stopThisInterval();
          return true;
        };

        if (abortIfStale()) return;
        try {
          const statusRes = await fetch(`/api/speaking/sessions?id=${sessionId}`);
          if (abortIfStale() || !statusRes.ok) return;

          const statusData = await statusRes.json();
          if (abortIfStale()) return;

          const s = statusData?.session;
          if (s?.status === "COMPLETED") {
            stopThisInterval();
            activeSessionIdRef.current = null;
            setResult({
              id: s.id,
              score: s.scores?.overall ?? 0,
              scores: s.scores,
              feedback: s.feedback,
              submittedAt: s.completedAt || s.startedAt,
              scenario: s.scenario,
            });
            setShowResult(true);
            finishSubmittingForOp(op);
            void refreshHistory();
          } else if (s?.status === "FAILED") {
            stopThisInterval();
            activeSessionIdRef.current = null;
            setActionError(messages.failedEvaluation);
            finishSubmittingForOp(op);
            void refreshHistory();
          }
        } catch (pollErr) {
          if (abortIfStale()) return;
          console.error("Error polling speaking session:", pollErr);
        }
      }, 3000);

      pollIntervalRef.current = intervalId;
    } catch (err) {
      console.error(messages.logLabel, err);
      if (!isOperationActive(op)) return;
      setActionError(messages.networkError);
      finishSubmittingForOp(op);
    }
  }

  async function submitConversation(selectedScenario: SpeakingScenario | null) {
    if (!selectedScenario || submittingRef.current) return;
    const currentSession = recordingRef.current;
    const activeSession =
      currentSession && !currentSession.discarded ? currentSession : null;
    const hasActiveRecorder = isRecorderActive(activeSession);
    const hasActiveRecognition = Boolean(
      activeSession &&
        (activeSession.recognitionState === "active" ||
          activeSession.recognitionState === "stopping")
    );
    const currentAudioUrl = latestAudioUrlRef.current ?? audioUrlState;
    const hasContent = Boolean(transcriptRef.current.trim() || currentAudioUrl);
    if (
      !hasActiveRecorder &&
      !hasActiveRecognition &&
      !isRecording &&
      !hasContent
    ) {
      return;
    }

    const op = ++operationRef.current;
    submittingRef.current = true;
    setIsSubmitting(true);
    setActionError(null);

    let payload: SubmitPayload;
    try {
      let finalTranscript = transcriptRef.current;
      let finalAudioUrl = currentAudioUrl;
      if (hasActiveRecorder || hasActiveRecognition || isRecording) {
        const stopped = await stopRecording();
        if (!isOperationActive(op)) return;
        finalTranscript = transcriptRef.current;
        finalAudioUrl = stopped.audioUrl;
      }
      if (!finalTranscript.trim() && !finalAudioUrl) {
        finishSubmittingForOp(op);
        return;
      }
      payload = {
        scenarioId: selectedScenario.id,
        transcriptText: finalTranscript,
        audioUrl: finalAudioUrl,
        durationSec: recordingTime,
      };
    } catch (err) {
      console.error("Failed to prepare speaking submission:", err);
      if (isOperationActive(op)) {
        setActionError(PREPARE_RECORDING_ERROR_MESSAGE);
        finishSubmittingForOp(op);
      }
      return;
    }

    await submitAndPoll(op, payload, CONVERSATION_SUBMIT_MESSAGES);
  }

  async function submitReadAlong(
    selectedScenario: SpeakingScenario | null,
    transcriptText: string,
    audioUrl: string | null,
    durationSec: number
  ) {
    if (
      !selectedScenario ||
      submittingRef.current ||
      (!transcriptText.trim() && !audioUrl)
    ) {
      return;
    }
    const op = ++operationRef.current;
    submittingRef.current = true;
    setIsSubmitting(true);
    setActionError(null);
    await submitAndPoll(
      op,
      {
        scenarioId: selectedScenario.id,
        transcriptText,
        audioUrl,
        durationSec,
      },
      READ_ALONG_SUBMIT_MESSAGES
    );
  }

  const resetSession = useCallback(() => {
    invalidateActiveSession();
    resetRecorderState();
    setActionError(null);
    setIsSubmitting(false);
    setShowResult(false);
    setResult(null);
  }, [invalidateActiveSession, resetRecorderState]);

  return {
    transcript,
    setTranscript: updateTranscript,
    actionError,
    isSubmitting,
    isRecording,
    isPaused,
    showResult,
    result,
    recordingTime,
    audioUrlState,
    isUploadingAudio,
    toggleRecording,
    submitConversation,
    submitReadAlong,
    resetForPractice: resetSession,
    resetSession,
    leavePractice: resetSession,
    refreshHistory,
  };
}
