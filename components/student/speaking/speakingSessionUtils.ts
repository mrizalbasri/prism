import type {
  Session,
  SessionApi,
  SpeechRecognitionInstance,
} from "./types";

export type RawSessionApi = SessionApi & {
  completedAt?: string;
  startedAt?: string;
};

export type SubmitMessages = {
  failedRequest: string;
  failedEvaluation: string;
  networkError: string;
  logLabel: string;
};

export type SubmitPayload = {
  scenarioId: string;
  transcriptText: string;
  audioUrl: string | null;
  durationSec: number;
};

export type SpeechRecognitionController = Omit<
  SpeechRecognitionInstance,
  "onresult" | "onerror" | "onend"
> & {
  onresult: SpeechRecognitionInstance["onresult"] | null;
  onerror: SpeechRecognitionInstance["onerror"] | null;
  onend: SpeechRecognitionInstance["onend"] | null;
  abort?: () => void;
};

export type SpeechRecognitionWindow = {
  SpeechRecognition?: new () => SpeechRecognitionController;
  webkitSpeechRecognition?: new () => SpeechRecognitionController;
};

export type RecordingSession = {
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

export const CONVERSATION_SUBMIT_MESSAGES: SubmitMessages = {
  failedRequest: "Gagal mengirimkan latihan berbicara. Silakan coba lagi.",
  failedEvaluation:
    "Penilaian AI gagal. Rekaman tetap tersimpan; hubungi admin untuk mengulang penilaian.",
  networkError:
    "Terjadi kesalahan koneksi saat mengirim latihan. Silakan coba lagi.",
  logLabel: "Submit speaking score error:",
};

export const READ_ALONG_SUBMIT_MESSAGES: SubmitMessages = {
  failedRequest: "Gagal mengirimkan latihan membaca. Silakan coba lagi.",
  failedEvaluation:
    "Penilaian AI gagal. Rekaman latihan tetap tersimpan; hubungi admin untuk mengulang penilaian.",
  networkError:
    "Terjadi kesalahan koneksi saat mengirim latihan membaca. Silakan coba lagi.",
  logLabel: "Submit read-along score error:",
};

export const PREPARE_RECORDING_ERROR_MESSAGE =
  "Gagal menghentikan rekaman suara. Silakan coba lagi.";
export const RECOGNITION_END_TIMEOUT_MS = 1500;

const SPEECH_ERROR_MESSAGES: Record<string, string> = {
  "not-allowed":
    "Akses mikrofon ditolak. Aktifkan izin mikrofon browser atau gunakan input transkrip manual.",
  "no-speech":
    "Tidak ada suara yang terdeteksi. Coba berbicara lebih dekat atau gunakan input manual.",
  "audio-capture":
    "Perangkat mikrofon tidak terdeteksi. Pastikan mikrofon terhubung dan aktif.",
};

export function getSpeechRecognitionErrorMessage(error: string): string {
  return (
    SPEECH_ERROR_MESSAGES[error] ??
    `Gagal merekam suara (${error}). Silakan coba lagi atau ketik jawaban langsung.`
  );
}

export function isInvalidStateError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    (err as { name?: unknown }).name === "InvalidStateError"
  );
}

export function detachRecorderHandlers(mr: MediaRecorder | null) {
  if (!mr) return;
  mr.ondataavailable = null;
  mr.onstop = null;
  mr.onerror = null;
}

export function cleanupSessionRecorderAndStream(session: RecordingSession) {
  detachRecorderHandlers(session.recorder);
  session.recorder = null;
  session.stream?.getTracks().forEach((track) => track.stop());
  session.stream = null;
}

export function cancelPendingResume(session: RecordingSession) {
  session.pendingResume = false;
  if (session.resumeTimeoutId) {
    clearTimeout(session.resumeTimeoutId);
    session.resumeTimeoutId = null;
  }
}

export function ensureStoppingPromise(session: RecordingSession): Promise<void> {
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

export function resolveSessionStopping(session: RecordingSession) {
  const resolve = session.resolveStopping;
  const submitCancel = session.submitWaitCancel;
  session.submitWaitCancel = null;
  submitCancel?.();
  resolve?.();
  session.stopping = null;
  session.resolveStopping = null;
}

export function isRecorderActive(session: RecordingSession | null): boolean {
  const state = session?.recorder?.state;
  return state === "recording" || state === "paused";
}

export function createRecordingSession(id: number): RecordingSession {
  return {
    id,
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
}

export function teardownRecordingSession(session: RecordingSession) {
  session.discarded = true;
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
