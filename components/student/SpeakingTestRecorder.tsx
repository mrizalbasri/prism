"use client";

import { useEffect, useState, useRef } from "react";

type SpeakingTestRecorderProps = {
  text: string;
  audioUrl: string | null;
  onChange: (text: string, audioUrl: string | null) => void;
  /** True from the start of a recording until its upload finishes, so the test cannot advance without it. */
  onUploadingChange?: (uploading: boolean) => void;
  /** Stops an active recording early enough to upload it before the section closes. */
  isTimeAlmostUp?: boolean;
};

const UPLOAD_TIMEOUT_MS = 60_000;

// The server checks file contents against the extension, and Safari records mp4 instead of webm.
function getAudioFormat(mimeType: string): { type: string; extension: string } {
  if (mimeType.includes("mp4")) return { type: "audio/mp4", extension: "m4a" };
  if (mimeType.includes("ogg")) return { type: "audio/ogg", extension: "ogg" };
  return { type: "audio/webm", extension: "webm" };
}

export default function SpeakingTestRecorder({
  text,
  audioUrl,
  onChange,
  onUploadingChange,
  isTimeAlmostUp = false,
}: SpeakingTestRecorderProps) {
  const [isStarting, setIsStarting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [failedRecording, setFailedRecording] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const recognitionFailedRef = useRef(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const isMountedRef = useRef(true);
  const isRecordingRef = useRef(false);

  // Keep references to text and audioUrl to avoid re-binding SpeechRecognition on every key stroke
  const textRef = useRef(text);
  const audioUrlRef = useRef(audioUrl);

  useEffect(() => {
    textRef.current = text;
    audioUrlRef.current = audioUrl;
  }, [text, audioUrl]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      // Clean up media stream and speech recognition on unmount
      isMountedRef.current = false;
      isRecordingRef.current = false;
      stopRecognition();
      stopRecording();
      releaseMicrophone();
    };
  }, []);

  useEffect(() => {
    if (isTimeAlmostUp) stopRecording();
  }, [isTimeAlmostUp]);

  function stopRecognition() {
    try {
      recognitionRef.current?.stop();
    } catch (e) {
      console.error("Failed to stop speech recognition:", e);
    }
  }

  function releaseMicrophone() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  // The recorder's onstop handler resets the state and uploads the audio.
  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  }

  // Speech recognition only fills in the transcript; it must never end the recording itself.
  function startRecognition() {
    recognitionFailedRef.current = false;

    if (!recognitionRef.current) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + " ";
          }
        }
        if (finalTranscript) {
          const updated = textRef.current + finalTranscript;
          onChange(updated, audioUrlRef.current);
        }
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onerror = (event: any) => {
        // Silence is temporary; any other error would repeat on every restart.
        if (event.error !== "no-speech") {
          console.warn("Speech recognition unavailable:", event.error);
          recognitionFailedRef.current = true;
        }
      };

      // Browsers end recognition after a pause, so resume it while audio is still being recorded.
      rec.onend = () => {
        if (!isRecordingRef.current || recognitionFailedRef.current) return;
        try {
          rec.start();
        } catch (err) {
          console.warn("Failed to resume speech recognition:", err);
        }
      };

      recognitionRef.current = rec;
    }

    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn("Failed to start speech recognition:", err);
    }
  }

  async function uploadRecording(file: File) {
    setError(null);
    setFailedRecording(null);
    setIsUploadingAudio(true);
    onUploadingChange?.(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
      });
      if (!uploadRes.ok) throw new Error(`Audio upload failed: ${uploadRes.status}`);

      const uploadData = await uploadRes.json();
      onChange(textRef.current, uploadData.url);
    } catch (uploadErr) {
      console.error("Error uploading audio file:", uploadErr);
      setFailedRecording(file);
      setError("Rekaman belum tersimpan ke server. Periksa koneksi internet Anda, lalu unggah ulang tanpa perlu merekam lagi.");
    } finally {
      setIsUploadingAudio(false);
      onUploadingChange?.(false);
    }
  }

  async function startRecording() {
    setError(null);
    setFailedRecording(null);
    setIsStarting(true);
    onChange("", null);
    onUploadingChange?.(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      if (!isMountedRef.current) {
        releaseMicrophone();
        onUploadingChange?.(false);
        return;
      }

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        isRecordingRef.current = false;
        setIsRecording(false);
        stopRecognition();
        releaseMicrophone();

        if (audioChunksRef.current.length === 0) {
          setError("Tidak ada suara yang terekam. Periksa mikrofon Anda, lalu rekam ulang.");
          onUploadingChange?.(false);
          return;
        }

        const { type, extension } = getAudioFormat(mediaRecorder.mimeType);
        void uploadRecording(new File(audioChunksRef.current, `recording.${extension}`, { type }));
      };

      mediaRecorder.start();
      isRecordingRef.current = true;
      setIsRecording(true);
      startRecognition();
    } catch (err) {
      console.error("Failed to start MediaRecorder:", err);
      releaseMicrophone();
      onUploadingChange?.(false);
      setError("Gagal mengakses mikrofon. Pastikan mikrofon terhubung dan izinnya aktif di browser, lalu coba lagi.");
    } finally {
      setIsStarting(false);
    }
  }

  return (
    <div className="pl-0 md:pl-12 space-y-6">
      <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl bg-gray-50 dark:bg-gray-900/50 space-y-4">
        {error && (
          <div className="w-full flex items-start gap-3 p-4 rounded-xl border border-red-200 dark:border-red-900/30 bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-300 text-xs font-medium leading-relaxed relative">
            <span className="material-symbols-outlined text-red-500 text-lg select-none">warning</span>
            <div className="flex-1 pr-6">{error}</div>
            <button
              type="button"
              onClick={() => setError(null)}
              className="absolute top-3.5 right-3.5 text-red-500 hover:text-red-700 dark:hover:text-red-200 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        )}

        <div className="flex items-center justify-center">
          {/* Main Button: Start or Stop */}
          <div className="relative">
            {isRecording && (
              <>
                <div className="absolute inset-0 bg-red-500/30 rounded-full animate-ping scale-150"></div>
                <div className="absolute inset-0 bg-red-500/20 rounded-full animate-pulse scale-125"></div>
              </>
            )}
            <button
              type="button"
              onClick={!isRecording ? startRecording : stopRecording}
              disabled={isUploadingAudio || isStarting || (isTimeAlmostUp && !isRecording)}
              className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-105 cursor-pointer border-0 ${
                isRecording
                  ? "bg-red-600 text-white animate-pulse"
                  : "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400"
              }`}
              style={{
                boxShadow: isRecording ? "0 0 20px 4px rgba(239, 68, 68, 0.5)" : undefined
              }}
            >
              <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: isRecording ? "'FILL' 1" : undefined }}>
                {isRecording ? "stop" : "mic"}
              </span>
            </button>
          </div>
        </div>
        <p className="font-hanken font-bold text-gray-800 dark:text-white">
          {isUploadingAudio 
            ? "Mengunggah rekaman..." 
            : isRecording 
              ? "Sedang Merekam... Klik untuk Berhenti" 
              : "Klik untuk Rekam Suara"}
        </p>
        
        {isUploadingAudio && (
          <p className="text-xs text-blue-500 font-semibold animate-pulse">
            Menyimpan file audio Anda ke server...
          </p>
        )}

        {failedRecording && (
          <button
            type="button"
            onClick={() => void uploadRecording(failedRecording)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">upload</span>
            Unggah Ulang Rekaman
          </button>
        )}

        {audioUrl && !isRecording && (
          <p className="text-xs text-green-600 dark:text-green-400 font-semibold">
            Rekaman suara berhasil disimpan ke server!
          </p>
        )}

        <p className="font-inter text-xs text-gray-400 dark:text-gray-550 text-center max-w-xs leading-relaxed">
          Gunakan mikrofon yang berfungsi dengan baik. Ucapkan kalimat di atas dengan lantang dan jelas dalam bahasa Inggris.
        </p>
        
        {(text || audioUrl) && !isRecording && !isUploadingAudio && (
          <button
            type="button"
            onClick={() => {
              onChange("", null);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/35 dark:text-red-400 dark:hover:bg-red-900/20 text-xs font-bold transition-all cursor-pointer bg-white dark:bg-gray-800"
          >
            <span className="material-symbols-outlined text-sm">delete</span>
            Ulangi Rekaman (Reset)
          </button>
        )}
        
        <div className="w-full space-y-1.5 pt-2">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
            Transkrip Rekaman Suara (Opsional jika merekam suara)
          </span>
          <textarea
            value={text}
            readOnly
            className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-750 bg-gray-50/50 dark:bg-gray-900/40 font-inter text-xs text-gray-550 dark:text-gray-400 resize-none h-24 focus:outline-none leading-relaxed cursor-not-allowed"
            placeholder="Hasil rekaman suara Anda akan terketik di sini secara otomatis saat Anda berbicara..."
          />
        </div>
      </div>
    </div>
  );
}
