"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MutableRefObject } from "react";
import {
  cancelPendingResume,
  cleanupSessionRecorderAndStream,
  createRecordingSession,
  detachRecorderHandlers,
  ensureStoppingPromise,
  getSpeechRecognitionErrorMessage,
  isInvalidStateError,
  isRecorderActive,
  RECOGNITION_END_TIMEOUT_MS,
  resolveSessionStopping,
  teardownRecordingSession,
  type RecordingSession,
  type SpeechRecognitionController,
  type SpeechRecognitionWindow,
} from "./speakingSessionUtils";

interface UseSpeakingRecorderOptions {
  mountedRef: MutableRefObject<boolean>;
  submittingRef: MutableRefObject<boolean>;
  onError: (message: string) => void;
}

export function useSpeakingRecorder({
  mountedRef,
  submittingRef,
  onError,
}: UseSpeakingRecorderOptions) {
  const [transcript, setTranscript] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrlState, setAudioUrlState] = useState<string | null>(null);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);

  const recordingRef = useRef<RecordingSession | null>(null);
  const recordingSessionSeqRef = useRef(0);
  const transcriptRef = useRef("");
  const latestAudioUrlRef = useRef<string | null>(null);

  const updateTranscript = useCallback(
    (value: string | ((prev: string) => string)) => {
      const next =
        typeof value === "function" ? value(transcriptRef.current) : value;
      transcriptRef.current = next;
      setTranscript(next);
    },
    []
  );

  const isSessionCurrent = useCallback(
    (session: RecordingSession) =>
      mountedRef.current &&
      !session.discarded &&
      recordingRef.current === session,
    [mountedRef]
  );

  const discardRecordingSession = useCallback(
    (session: RecordingSession | null) => {
      if (!session) return;
      if (recordingRef.current === session) recordingRef.current = null;
      teardownRecordingSession(session);
    },
    []
  );

  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    let resetTimer: NodeJS.Timeout | undefined;
    if (isRecording && !isPaused) {
      interval = setInterval(() => setRecordingTime((prev) => prev + 1), 1000);
    } else if (!isRecording && !isPaused) {
      resetTimer = setTimeout(() => setRecordingTime(0), 0);
    }
    return () => {
      if (interval) clearInterval(interval);
      if (resetTimer) clearTimeout(resetTimer);
    };
  }, [isRecording, isPaused]);

  function scheduleResumeAfterStop(session: RecordingSession) {
    cancelPendingResume(session);
    ensureStoppingPromise(session);
    session.pendingResume = true;
    session.resumeTimeoutId = setTimeout(() => {
      session.resumeTimeoutId = null;
      if (
        !isSessionCurrent(session) ||
        !session.pendingResume ||
        submittingRef.current
      ) {
        return;
      }
      session.pendingResume = false;
      session.recognitionState = "idle";
      resolveSessionStopping(session);
      startRecognitionForSession(session, false);
    }, RECOGNITION_END_TIMEOUT_MS);
  }

  function startRecognitionForSession(
    session: RecordingSession,
    allowRetry: boolean
  ) {
    const rec = session.recognition;
    if (!rec || !isSessionCurrent(session)) return;

    if (session.recognitionState === "stopping") {
      scheduleResumeAfterStop(session);
      return;
    }

    cancelPendingResume(session);
    session.recognitionState = "active";
    session.submitStoppingRecognition = false;
    try {
      rec.start();
    } catch (err) {
      if (isInvalidStateError(err)) {
        session.recognitionState = "stopping";
        ensureStoppingPromise(session);
        if (allowRetry) {
          scheduleResumeAfterStop(session);
        } else {
          console.error("Failed to start speech recognition:", err);
        }
        return;
      }
      session.recognitionState = "idle";
      resolveSessionStopping(session);
      console.error("Failed to start speech recognition:", err);
    }
  }

  function createSpeechRecognitionForSession(
    session: RecordingSession
  ): SpeechRecognitionController | null {
    if (typeof window === "undefined") return null;
    const w = window as unknown as SpeechRecognitionWindow;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (event) => {
      if (!isSessionCurrent(session)) return;
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + " ";
        }
      }
      if (finalTranscript) updateTranscript((prev) => prev + finalTranscript);
    };

    rec.onerror = (event) => {
      if (!isSessionCurrent(session)) return;
      console.error("Speech recognition error:", event.error);
      const wasSubmittingStop =
        submittingRef.current && session.submitStoppingRecognition;
      cancelPendingResume(session);
      session.submitStoppingRecognition = false;
      session.recognitionState = "idle";
      resolveSessionStopping(session);
      setIsRecording(false);
      if (!wasSubmittingStop) {
        onError(getSpeechRecognitionErrorMessage(event.error));
      }
    };

    rec.onend = () => {
      if (!isSessionCurrent(session)) return;
      const shouldResume = session.pendingResume && !submittingRef.current;
      cancelPendingResume(session);
      session.submitStoppingRecognition = false;
      session.recognitionState = "idle";
      resolveSessionStopping(session);
      if (shouldResume) {
        startRecognitionForSession(session, false);
        return;
      }
      setIsRecording(false);
    };

    return rec;
  }

  function stopRecognitionAndWait(
    session: RecordingSession | null
  ): { promise: Promise<void>; cancel: () => void } {
    if (!session || !isSessionCurrent(session)) {
      return { promise: Promise.resolve(), cancel: () => {} };
    }

    cancelPendingResume(session);
    const rec = session.recognition;
    if (!rec || session.recognitionState === "idle") {
      return { promise: Promise.resolve(), cancel: () => {} };
    }

    session.submitStoppingRecognition = true;
    const stoppingPromise = ensureStoppingPromise(session);

    if (session.recognitionState === "active") {
      session.recognitionState = "stopping";
      try {
        rec.stop();
      } catch (err) {
        console.error(err);
        session.submitStoppingRecognition = false;
        session.recognitionState = "idle";
        resolveSessionStopping(session);
        return { promise: Promise.resolve(), cancel: () => {} };
      }
    }

    if (!session.stopping) {
      return { promise: Promise.resolve(), cancel: () => {} };
    }

    let cancelWait = () => {};
    const promise = new Promise<void>((resolve) => {
      let settled = false;
      let timeoutId: ReturnType<typeof setTimeout> | null = null;
      const finish = (timedOut: boolean) => {
        if (settled) return;
        settled = true;
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
        if (session.submitWaitCancel === cancel) {
          session.submitWaitCancel = null;
        }
        if (timedOut) {
          session.submitStoppingRecognition = false;
          session.recognitionState = "idle";
          resolveSessionStopping(session);
        }
        resolve();
      };

      const cancel = () => {
        session.submitStoppingRecognition = false;
        finish(false);
      };

      cancelWait = cancel;
      session.submitWaitCancel = cancel;

      timeoutId = setTimeout(() => finish(true), RECOGNITION_END_TIMEOUT_MS);
      void stoppingPromise.then(() => finish(false));
    });

    return { promise, cancel: cancelWait };
  }

  async function stopRecording(): Promise<{ audioUrl: string | null }> {
    const session = recordingRef.current;
    if (!session || session.discarded) {
      if (mountedRef.current) {
        setIsRecording(false);
        setIsPaused(false);
      }
      return { audioUrl: latestAudioUrlRef.current };
    }

    const recognitionWait = stopRecognitionAndWait(session);

    const clearRecordingState = (clearUpload: boolean) => {
      if (!isSessionCurrent(session)) return;
      setIsRecording(false);
      setIsPaused(false);
      if (clearUpload) setIsUploadingAudio(false);
    };

    const recorderPromise = new Promise<string | null>((resolve, reject) => {
      const mr = session.recorder;
      if (!mr || (mr.state !== "recording" && mr.state !== "paused")) {
        cleanupSessionRecorderAndStream(session);
        resolve(latestAudioUrlRef.current);
        return;
      }

      let settled = false;
      const settle = (fn: () => void) => {
        if (settled) return;
        settled = true;
        if (session.recorderWaitCancel === cancelRecorderWait) {
          session.recorderWaitCancel = null;
        }
        fn();
      };

      const cancelRecorderWait = () => {
        settle(() => resolve(null));
      };
      session.recorderWaitCancel = cancelRecorderWait;

      const failRecorder = (err: unknown) => {
        cleanupSessionRecorderAndStream(session);
        clearRecordingState(true);
        settle(() => reject(err));
      };

      const originalOnStop = mr.onstop;
      const originalOnError = mr.onerror;

      mr.onstop = async (e) => {
        detachRecorderHandlers(mr);
        let uploadedUrl: string | null = latestAudioUrlRef.current;
        try {
          if (originalOnStop) {
            const resultUrl = await (
              originalOnStop as (event: Event) => Promise<string | null | void>
            ).call(mr, e);
            uploadedUrl =
              typeof resultUrl === "string" || resultUrl === null
                ? resultUrl
                : latestAudioUrlRef.current;
          }
          cleanupSessionRecorderAndStream(session);
          settle(() => resolve(uploadedUrl));
        } catch (stopErr) {
          failRecorder(stopErr);
        }
      };

      mr.onerror = (e) => {
        originalOnError?.call(mr, e);
        failRecorder(e);
      };

      try {
        mr.stop();
      } catch (stopErr) {
        failRecorder(stopErr);
      }
    });

    try {
      const [audioUrl] = await Promise.all([
        recorderPromise,
        recognitionWait.promise,
      ]);
      clearRecordingState(false);
      if (recordingRef.current === session) {
        discardRecordingSession(session);
      }
      return { audioUrl };
    } catch (err) {
      recognitionWait.cancel();
      discardRecordingSession(session);
      throw err;
    }
  }

  async function toggleRecording() {
    const currentSession = recordingRef.current;
    const activeSession =
      currentSession && !currentSession.discarded ? currentSession : null;
    // Ignore repeated clicks while microphone permissions are still pending.
    if (activeSession?.starting) return;

    const hasActiveMedia = Boolean(
      activeSession &&
        (isRecorderActive(activeSession) ||
          activeSession.recognitionState !== "idle")
    );

    if (isPaused && activeSession) {
      if (activeSession.recorder?.state === "paused") {
        activeSession.recorder.resume();
      }
      startRecognitionForSession(activeSession, true);
      setIsRecording(true);
      setIsPaused(false);
      return;
    }

    if (!isRecording && !hasActiveMedia) {
      discardRecordingSession(recordingRef.current);

      const session = createRecordingSession(++recordingSessionSeqRef.current);
      recordingRef.current = session;

      updateTranscript("");
      latestAudioUrlRef.current = null;
      setAudioUrlState(null);
      setIsPaused(false);

      session.recognition = createSpeechRecognitionForSession(session);
      startRecognitionForSession(session, true);

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        session.starting = false;
        if (!isSessionCurrent(session)) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        session.stream = stream;
        const mediaRecorder = new MediaRecorder(stream);
        session.recorder = mediaRecorder;
        mediaRecorder.ondataavailable = (event) => {
          if (!isSessionCurrent(session)) return;
          if (event.data.size > 0) session.chunks.push(event.data);
        };
        mediaRecorder.onstop = async () => {
          if (!isSessionCurrent(session)) return null;
          const audioBlob = new Blob(session.chunks, { type: "audio/webm" });
          setIsUploadingAudio(true);
          let uploadedUrl: string | null = null;
          try {
            const formData = new FormData();
            formData.append("file", audioBlob, "recording.webm");
            const uploadRes = await fetch("/api/upload", {
              method: "POST",
              body: formData,
            });
            if (!isSessionCurrent(session)) return null;
            if (uploadRes.ok) {
              const uploadData = await uploadRes.json();
              if (!isSessionCurrent(session)) return null;
              uploadedUrl = uploadData.url ?? null;
              latestAudioUrlRef.current = uploadedUrl;
              setAudioUrlState(uploadedUrl);
            }
          } catch (uploadErr) {
            console.error("Error uploading audio file:", uploadErr);
          } finally {
            if (isSessionCurrent(session)) setIsUploadingAudio(false);
          }
          return uploadedUrl;
        };
        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Failed to start MediaRecorder:", err);
        session.starting = false;
        if (!session.recorder && session.stream) {
          session.stream.getTracks().forEach((track) => track.stop());
          session.stream = null;
        }
        if (isSessionCurrent(session) && !session.recognition) {
          onError(
            "Gagal mengakses mikrofon. Izinkan akses mikrofon browser atau gunakan input transkrip manual."
          );
        }
      }
    } else if (activeSession) {
      if (activeSession.recorder?.state === "recording") {
        activeSession.recorder.pause();
      }
      cancelPendingResume(activeSession);
      const rec = activeSession.recognition;
      if (rec && activeSession.recognitionState === "active") {
        activeSession.recognitionState = "stopping";
        ensureStoppingPromise(activeSession);
        try {
          rec.stop();
        } catch (e) {
          activeSession.recognitionState = "idle";
          resolveSessionStopping(activeSession);
          console.error(e);
        }
      }
      setIsPaused(true);
    }
  }

  const resetRecorderState = useCallback(() => {
    updateTranscript("");
    latestAudioUrlRef.current = null;
    setAudioUrlState(null);
    setIsUploadingAudio(false);
    setIsRecording(false);
    setIsPaused(false);
    setRecordingTime(0);
  }, [updateTranscript]);

  return {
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
  };
}
