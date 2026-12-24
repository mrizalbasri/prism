"use client";

import { PracticeIcon } from '@/components/student/PracticeIcon';
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import FeedbackBanner from "@/components/student/FeedbackBanner";
import { READ_ALONG_LIMIT_SEC } from "@/components/student/speaking/types";
import ReadAlongPlayer from "@/components/student/speaking/ReadAlongPlayer";
import SpeakingHistory from "@/components/student/speaking/SpeakingHistory";
import SpeakingPracticePanel from "@/components/student/speaking/SpeakingPracticePanel";
import SpeakingResultView from "@/components/student/speaking/SpeakingResultView";
import SpeakingScenarioList from "@/components/student/speaking/SpeakingScenarioList";
import {
  mapSpeakingSessions,
  useSpeakingSession,
} from "@/components/student/speaking/useSpeakingSession";
import type { Session, SpeakingScenario } from "@/components/student/speaking/types";

export default function SpeakingPage() {
  const router = useRouter();
  const [scenarios, setScenarios] = useState<SpeakingScenario[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<SpeakingScenario | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [view, setView] = useState<"scenarios" | "practice" | "history">("scenarios");
  const [subTab, setSubTab] = useState<"conversation" | "read-along">("conversation");

  const speakingSession = useSpeakingSession({
    onSessionsUpdated: setSessions,
  });

  useEffect(() => {
    let active = true;
    async function loadData() {
      setLoadError(null);
      try {
        const [scenariosRes, sessionsRes] = await Promise.all([
          fetch("/api/speaking/scenarios"),
          fetch("/api/speaking/sessions"),
        ]);
        if (!active) return;

        if (!scenariosRes.ok) {
          if (scenariosRes.status === 401) router.push("/login");
          if (scenariosRes.status === 403) router.push("/student");
          if (scenariosRes.status !== 401 && scenariosRes.status !== 403) {
            setLoadError("Skenario speaking gagal dimuat. Periksa koneksi Anda lalu coba lagi.");
          }
          return;
        }

        const scenariosData = await scenariosRes.json();
        const sessionsData = sessionsRes.ok ? await sessionsRes.json() : { sessions: [] };
        if (!active) return;

        setScenarios(scenariosData.scenarios || []);
        setSessions(mapSpeakingSessions(sessionsData.sessions || []));
      } catch (err) {
        if (!active) return;
        console.error("Failed to load speaking data:", err);
        setLoadError("Skenario speaking gagal dimuat. Periksa koneksi Anda lalu coba lagi.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadData();
    return () => {
      active = false;
    };
  }, [router]);

  function startNewPractice(scenario: SpeakingScenario) {
    setSelectedScenario(scenario);
    speakingSession.resetForPractice();
    setView("practice");
  }

  function leavePracticeTo(nextView: "scenarios" | "history") {
    speakingSession.leavePractice();
    setSelectedScenario(null);
    setView(nextView);
    if (nextView === "history") {
      void speakingSession.refreshHistory();
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="font-hanken font-bold text-blue-600 dark:text-blue-400">Memuat Speaking Practice...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-gray-50 px-6 py-12 dark:bg-gray-950">
        <main className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center">
          <FeedbackBanner
            tone="error"
            title="Speaking Practice tidak tersedia"
            actionLabel="Coba lagi"
            onAction={() => window.location.reload()}
          >
            {loadError}
          </FeedbackBanner>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col font-inter">
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link href="/student" className="flex items-center">
              <Logo className="h-8 w-24" />
            </Link>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              <PracticeIcon name="speaking" size={32} />
              <span className="sr-only sm:not-sr-only">Speaking Practice</span>
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => leavePracticeTo("scenarios")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-hanken text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                view === "scenarios"
                  ? "bg-red-600 text-white"
                  : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <span className="material-symbols-outlined text-lg">campaign</span>
              <span className="hidden sm:inline">Skenario</span>
            </button>
            <button
              onClick={() => leavePracticeTo("history")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-hanken text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                view === "history"
                  ? "bg-red-600 text-white"
                  : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              <span className="material-symbols-outlined text-lg">history</span>
              <span className="hidden sm:inline">Riwayat</span>
            </button>
            <Link
              href="/student"
              aria-label="Kembali ke dashboard"
              className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10">
        {view === "scenarios" && (
          <SpeakingScenarioList
            scenarios={scenarios}
            subTab={subTab}
            onSubTabChange={setSubTab}
            onStartPractice={startNewPractice}
          />
        )}

        {view === "practice" && selectedScenario && !speakingSession.showResult && (
          selectedScenario.isReadAlong ? (
            <div className="space-y-6">
              {speakingSession.actionError && (
                <FeedbackBanner tone="error" title="Pengiriman belum selesai">
                  {speakingSession.actionError}
                </FeedbackBanner>
              )}
              <ReadAlongPlayer
                scenario={{
                  id: selectedScenario.id,
                  title: selectedScenario.title,
                  description: selectedScenario.description || "",
                  targetText: selectedScenario.targetText || "",
                  duration: READ_ALONG_LIMIT_SEC,
                  level: selectedScenario.level,
                }}
                onBack={() => leavePracticeTo("scenarios")}
                onSubmit={(transcriptText, audioUrl, durationSec) =>
                  speakingSession.submitReadAlong(
                    selectedScenario,
                    transcriptText,
                    audioUrl,
                    durationSec
                  )
                }
                isSubmitting={speakingSession.isSubmitting}
              />
            </div>
          ) : (
            <SpeakingPracticePanel
              scenario={selectedScenario}
              actionError={speakingSession.actionError}
              isSubmitting={speakingSession.isSubmitting}
              isRecording={speakingSession.isRecording}
              isPaused={speakingSession.isPaused}
              recordingTime={speakingSession.recordingTime}
              isUploadingAudio={speakingSession.isUploadingAudio}
              audioUrl={speakingSession.audioUrlState}
              transcript={speakingSession.transcript}
              onTranscriptChange={speakingSession.setTranscript}
              onBack={() => leavePracticeTo("scenarios")}
              onToggleRecording={() => void speakingSession.toggleRecording()}
              onSubmit={() => void speakingSession.submitConversation(selectedScenario)}
            />
          )
        )}

        {view === "practice" && speakingSession.showResult && speakingSession.result && (
          <SpeakingResultView
            result={speakingSession.result}
            onRetry={() => startNewPractice(selectedScenario!)}
            onBackToScenarios={() => leavePracticeTo("scenarios")}
          />
        )}

        {view === "history" && (
          <SpeakingHistory
            sessions={sessions}
            onBrowseScenarios={() => leavePracticeTo("scenarios")}
          />
        )}
      </main>
    </div>
  );
}
