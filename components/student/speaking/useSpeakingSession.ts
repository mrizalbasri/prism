"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  Session,
  SessionApi,
  SpeakingScenario,
  SpeechRecognitionInstance,
} from "./types";

type RawSessionApi = SessionApi & {
  completedAt?: string;
  startedAt?: string;
};

type SubmitMessages = {
  failedRequest: string;
  failedEvaluation: string;
  networkError: string;
  logLabel: string;
};

type SubmitPayload = {
  scenarioId: string;
  transcriptText: string;
  audioUrl: string | null;
  durationSec: number;
};

type SpeechRecognitionController = Omit<
  SpeechRecognitionInstance,
  "onresult" | "onerror" | "onend"
> & {
  onresult: SpeechRecognitionInstance["onresult"] | null;
  onerror: SpeechRecognitionInstance["onerror"] | null;
  onend: SpeechRecognitionInstance["onend"] | null;
  abort?: () => void;
};

type SpeechRecognitionWindow = {
  SpeechRecognition?: new () => SpeechRecognitionController;
  webkitSpeechRecognition?: new () => SpeechRecognitionController;
};

type RecordingSession = {
  id: number;
  chunks: Blob[];
  recorder: MediaRecorder | null;
  stream: MediaStream | null;
  recognition: SpeechRecognitionController | null;
  recognitionState: "idle" | "active" | "stopping";
  pendingResume: boolean;
  stopping: Promise<void> | null;
  resolveStopping: (() => void) | null;
  resumeTimeoutId: ReturnType<typeof setTimeout> | null;
  submitWaitCancel: (() => void) | null;
  recorderWaitCancel: (() => void) | null;
  submitStoppingRecognition: boolean;
  discarded: boolean;
  starting: boolean;
};

const CONVERSATION_SUBMIT_MESSAGES: SubmitMessages = {
  failedRequest: "Gagal mengirimkan latihan berbicara. Silakan coba lagi.",
  failedEvaluation:
    "Penilaian AI gagal. Rekaman tetap tersimpan; hubungi admin untuk mengulang penilaian.",
  networkError:
    "Terjadi kesalahan koneksi saat mengirim latihan. Silakan coba lagi.",
  logLabel: "Submit speaking score error:",
};

const READ_ALONG_SUBMIT_MESSAGES: SubmitMessages = {
  failedRequest: "Gagal mengirimkan latihan membaca. Silakan coba lagi.",
  failedEvaluation:
    "Penilaian AI gagal. Rekaman latihan tetap tersimpan; hubungi admin untuk mengulang penilaian.",
  networkError:
    "Terjadi kesalahan koneksi saat mengirim latihan membaca. Silakan coba lagi.",
  logLabel: "Submit read-along score error:",
};

const PREPARE_RECORDING_ERROR_MESSAGE = "Gagal menghentikan rekaman suara. Silakan coba lagi.";
const RECOGNITION_END_TIMEOUT_MS = 1500;
const SPEECH_ERROR_MESSAGES: Record<string, string> = {
  "not-allowed":
    "Akses mikrofon ditolak. Aktifkan izin mikrofon browser atau gunakan input transkrip manual.",
  "no-speech":
    "Tidak ada suara yang terdeteksi. Coba berbicara lebih dekat atau gunakan input manual.",
  "audio-capture":
    "Perangkat mikrofon tidak terdeteksi. Pastikan mikrofon terhubung dan aktif.",
};

function getSpeechRecognitionErrorMessage(error: string): string {
  return (
    SPEECH_ERROR_MESSAGES[error] ??
    `Gagal merekam suara (${error}). Silakan coba lagi atau ketik jawaban langsung.`
  );
}

function isInvalidStateError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    (err as { name?: unknown }).name === "InvalidStateError"
  );
}

function detachRecorderHandlers(mr: MediaRecorder | null) {
  if (!mr) return;
  mr.ondataavailable = null;
  mr.onstop = null;
  mr.onerror = null;
}

function cleanupSessionRecorderAndStream(session: RecordingSession) {
  detachRecorderHandlers(session.recorder);
  session.recorder = null;
  session.stream?.getTracks().forEach((track) => track.stop());
  session.stream = null;
}

function cancelPendingResume(session: RecordingSession) {
  session.pendingResume = false;
  if (session.resumeTimeoutId) {
    clearTimeout(session.resumeTimeoutId);
    session.resumeTimeoutId = null;
  }
}

function ensureStoppingPromise(session: RecordingSession): Promise<void> {
  if (session.stopping) return session.stopping;
  let resolveFn = () => {};
  const promise = new Promise<void>((resolve) => {
    resolveFn = resolve;
  });
  session.stopping = promise;
  session.resolveStopping = () => {
    if (session.stopping !== promise) return;
    session.stopping = null;
    session.resolveStopping = null;
    resolveFn();
  };
  return promise;
}

function resolveSessionStopping(session: RecordingSession) {
  const resolve = session.resolveStopping;
  session.stopping = null;
  session.resolveStopping = null;
  const submitCancel = session.submitWaitCancel;
  session.submitWaitCancel = null;
  submitCancel?.();
  resolve?.();
}

function isRecorderActive(session: RecordingSession | null): boolean {
  const state = session?.recorder?.state;
  return state === "recording" || state === "paused";
}

export function mapSpeakingSessions(rawSessions: RawSessionApi[] = []): Session[] {
  return rawSessions
    .map((sess): Session | null => {
      const submittedAt = sess.submittedAt || sess.completedAt || sess.startedAt;
      if (!sess.id || !submittedAt || !sess.scenario) return null;
      return {
        ...sess,
        id: sess.id,
        score: sess.overallScore ?? sess.score ?? 0,
        feedback: sess.feedback ?? null,
        submittedAt,
        scenario: sess.scenario,
      };
    })
    .filter((session): session is Session => session !== null);
}

export function formatSpeakingTime(seconds: number): string {
  const mins = Math.floor(seconds / 60).toString().padStart(2, "0");
  const secs = (seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

type UseSpeakingSessionOptions = {
  onSessionsUpdated: (sessions: Session[]) => void;
};

export function useSpeakingSession({ onSessionsUpdated }: UseSpeakingSessionOptions) {
  const [transcript, setTranscript] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState<Session | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrlState, setAudioUrlState] = useState<string | null>(null);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);

  const recordingRef = useRef<RecordingSession | null>(null);
  const recordingSessionSeqRef = useRef(0);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const submittingRef = useRef(false);
  const activeSessionIdRef = useRef<string | null>(null);
  const transcriptRef = useRef("");
  const latestAudioUrlRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  const operationRef = useRef(0);
  const historyRequestRef = useRef(0);

  const updateTranscript = useCallback((value: string | ((prev: string) => string)) => {
    const next = typeof value === "function" ? value(transcriptRef.current) : value;
    transcriptRef.current = next;
    setTranscript(next);
  }, []);

  const isOperationActive = (op: number) => mountedRef.current && operationRef.current === op;

  const isSessionCurrent = useCallback(
    (session: RecordingSession) =>
      mountedRef.current && !session.discarded && recordingRef.current === session,
    []
  );

  function finishSubmittingForOp(op: number) {
    if (!isOperationActive(op)) return;
    submittingRef.current = false;
    setIsSubmitting(false);
  }

  const discardRecordingSession = useCallback((session: RecordingSession | null) => {
    if (!session) return;
    session.discarded = true;
    if (recordingRef.current === session) recordingRef.current = null;

    cancelPendingResume(session);
    session.submitStoppingRecognition = false;

    const recorderCancel = session.recorderWaitCancel;
    session.recorderWaitCancel = null;
    recorderCancel?.();

    resolveSessionStopping(session);

    const rec = session.recognition;
    const shouldAbortRec = session.recognitionState !== "idle";
    session.recognitionState = "idle";
    session.recognition = null;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      if (shouldAbortRec) {
        try {
          if (typeof rec.abort === "function") {
            rec.abort();
          } else {
            rec.stop();
          }
        } catch (e) {
          console.error("Failed to abort speech recognition:", e);
        }
      }
    }

    const mr = session.recorder;
    session.recorder = null;
    if (mr) {
      detachRecorderHandlers(mr);
      if (mr.state !== "inactive") {
        try {
          mr.stop();
        } catch (e) {
          console.error("Failed to stop media recorder:", e);
        }
      }
    }

    session.stream?.getTracks().forEach((track) => track.stop());
    session.stream = null;
  }, []);

  const invalidateActiveSession = useCallback(() => {
    operationRef.current += 1;
    activeSessionIdRef.current = null;
    submittingRef.current = false;
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    discardRecordingSession(recordingRef.current);
  }, [discardRecordingSession]);

  const refreshHistory = useCallback(async () => {
    const reqId = ++historyRequestRef.current;
    try {
      const historyRes = await fetch("/api/speaking/sessions");
      if (!mountedRef.current || historyRequestRef.current !== reqId || !historyRes.ok) return;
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
      if (!isSessionCurrent(session) || !session.pendingResume || submittingRef.current) return;
      session.pendingResume = false;
      session.recognitionState = "idle";
      resolveSessionStopping(session);
      startRecognitionForSession(session, false);
    }, RECOGNITION_END_TIMEOUT_MS);
  }

  function startRecognitionForSession(session: RecordingSession, allowRetry: boolean) {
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
      const wasSubmittingStop = submittingRef.current && session.submitStoppingRecognition;
      cancelPendingResume(session);
      session.submitStoppingRecognition = false;
      session.recognitionState = "idle";
      resolveSessionStopping(session);
      setIsRecording(false);
      if (!wasSubmittingStop) setActionError(getSpeechRecognitionErrorMessage(event.error));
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
      const [audioUrl] = await Promise.all([recorderPromise, recognitionWait.promise]);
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
    const activeSession = currentSession && !currentSession.discarded ? currentSession : null;
    // Klik tambahan selama izin mikrofon masih diminta diabaikan sampai perekam siap.
    if (activeSession?.starting) return;
    const hasActiveMedia = Boolean(
      activeSession &&
        (isRecorderActive(activeSession) || activeSession.recognitionState !== "idle")
    );

    if (isPaused && activeSession) {
      if (activeSession.recorder?.state === "paused") activeSession.recorder.resume();
      startRecognitionForSession(activeSession, true);
      setIsRecording(true);
      setIsPaused(false);
      return;
    }

    if (!isRecording && !hasActiveMedia) {
      discardRecordingSession(recordingRef.current);

      const session: RecordingSession = {
        id: ++recordingSessionSeqRef.current,
        chunks: [],
        recorder: null,
        stream: null,
        recognition: null,
        recognitionState: "idle",
        pendingResume: false,
        stopping: null,
        resolveStopping: null,
        resumeTimeoutId: null,
        submitWaitCancel: null,
        recorderWaitCancel: null,
        submitStoppingRecognition: false,
        discarded: false,
        starting: true,
      };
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
            const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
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
          setActionError(
            "Gagal mengakses mikrofon. Izinkan akses mikrofon browser atau gunakan input transkrip manual."
          );
        }
      }
    } else if (activeSession) {
      if (activeSession.recorder?.state === "recording") activeSession.recorder.pause();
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

  async function submitAndPoll(op: number, payload: SubmitPayload, messages: SubmitMessages) {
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
          if (pollIntervalRef.current === intervalId) pollIntervalRef.current = null;
        };
        const abortIfStale = () => {
          if (isOperationActive(op) && activeSessionIdRef.current === sessionId) return false;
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
    const activeSession = currentSession && !currentSession.discarded ? currentSession : null;
    const hasActiveRecorder = isRecorderActive(activeSession);
    const hasActiveRecognition = Boolean(
      activeSession &&
        (activeSession.recognitionState === "active" ||
          activeSession.recognitionState === "stopping")
    );
    const currentAudioUrl = latestAudioUrlRef.current ?? audioUrlState;
    const hasContent = Boolean(transcriptRef.current.trim() || currentAudioUrl);
    if (!hasActiveRecorder && !hasActiveRecognition && !isRecording && !hasContent) return;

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
    if (!selectedScenario || submittingRef.current || (!transcriptText.trim() && !audioUrl)) return;
    const op = ++operationRef.current;
    submittingRef.current = true;
    setIsSubmitting(true);
    setActionError(null);
    await submitAndPoll(
      op,
      { scenarioId: selectedScenario.id, transcriptText, audioUrl, durationSec },
      READ_ALONG_SUBMIT_MESSAGES
    );
  }

  const resetSession = useCallback(() => {
    invalidateActiveSession();
    updateTranscript("");
    latestAudioUrlRef.current = null;
    setAudioUrlState(null);
    setIsUploadingAudio(false);
    setActionError(null);
    setIsSubmitting(false);
    setShowResult(false);
    setResult(null);
    setIsRecording(false);
    setIsPaused(false);
    setRecordingTime(0);
  }, [invalidateActiveSession, updateTranscript]);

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
