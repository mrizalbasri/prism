"use client";

import { PracticeIcon } from '@/components/student/PracticeIcon';
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ListeningTrackList } from "@/components/student/listening/ListeningTrackList";
import { ListeningPracticeView } from "@/components/student/listening/ListeningPracticeView";
import { ComprehensionHistoryList } from "@/components/student/comprehension/ComprehensionHistoryList";
import type {
  ComprehensionHistoryItem,
  ListeningSessionResult,
  ListeningTrackDetail,
  ListeningTrackSummary,
} from "@/components/student/comprehension/types";
import {
  LISTENING_CATEGORY_LABELS,
  type ListeningCategoryValue,
  type PracticeLevel,
} from "@/lib/comprehension-practice";

type TabMode = "browse" | "history";

export default function ListeningPracticePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabMode>("browse");
  const [tracks, setTracks] = useState<ListeningTrackSummary[]>([]);
  const [sessions, setSessions] = useState<ComprehensionHistoryItem[]>([]);
  const [levelFilter, setLevelFilter] = useState<PracticeLevel | "">("");
  const [onlyNew, setOnlyNew] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<ListeningCategoryValue | "">("");

  const [selectedTrack, setSelectedTrack] = useState<ListeningTrackDetail | null>(null);
  const [sessionResult, setSessionResult] = useState<ListeningSessionResult | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const [isLoadingList, setIsLoadingList] = useState(true);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [refreshNonce, setRefreshNonce] = useState(0);
  const submittingRef = useRef(false);
  const startedAtRef = useRef<number>(0);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/listening/sessions");
      if (res.ok) {
        const data = await res.json();
        setSessions(data.sessions ?? []);
      }
    } catch {
      // Non-blocking history refresh
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const params = new URLSearchParams();
        if (levelFilter) params.set("level", levelFilter);
        if (categoryFilter) params.set("category", categoryFilter);
        const qs = params.toString() ? `?${params.toString()}` : "";
        const res = await fetch(`/api/listening/tracks${qs}`);
        if (!active) return;
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (res.status === 403) {
          setPageError(
            "Akses modul terkunci. Masukkan token akses modul di Dashboard Mahasiswa terlebih dahulu."
          );
          return;
        }
        if (!res.ok) throw new Error("Gagal memuat daftar audio");
        const data = await res.json();
        if (!active) return;
        setPageError(null);
        setTracks(data.tracks ?? []);
      } catch (err) {
        if (!active) return;
        setPageError(err instanceof Error ? err.message : "Terjadi kesalahan saat memuat audio");
      } finally {
        if (active) setIsLoadingList(false);
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [levelFilter, categoryFilter, refreshNonce, router]);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const res = await fetch("/api/listening/sessions");
        if (!active || !res.ok) return;
        const data = await res.json();
        if (active) setSessions(data.sessions ?? []);
      } catch {
        // Non-blocking initial history fetch
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [refreshNonce]);

  const handleSelectTrack = async (trackId: string) => {
    setIsLoadingDetail(true);
    setPageError(null);
    setSubmitError(null);
    try {
      const res = await fetch(`/api/listening/tracks/${trackId}`);
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) throw new Error("Gagal memuat detail audio");
      const data = await res.json();
      setSelectedTrack(data.track);
      setSessionResult(null);
      setAnswers({});
      startedAtRef.current = Date.now();
    } catch (err) {
      setPageError(err instanceof Error ? err.message : "Gagal memuat track audio");
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleSelectHistorySession = async (sessionId: string) => {
    setIsLoadingDetail(true);
    setPageError(null);
    try {
      const res = await fetch(`/api/listening/sessions/${sessionId}`);
      if (!res.ok) throw new Error("Gagal memuat riwayat review");
      const data = await res.json();
      setSelectedTrack(null);
      setSessionResult(data.session);
      setAnswers({});
    } catch (err) {
      setPageError(err instanceof Error ? err.message : "Gagal memuat riwayat");
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedTrack || submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const durationSec = startedAtRef.current
        ? Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
        : 0;
      const res = await fetch("/api/listening/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trackId: selectedTrack.id,
          answers,
          durationSec,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan jawaban");
      }
      setSessionResult(data.session);
      setRefreshNonce((n) => n + 1);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Gagal mengirim jawaban");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleRetry = () => {
    const targetId = selectedTrack?.id ?? sessionResult?.trackId;
    if (!targetId) return;
    void handleSelectTrack(targetId);
  };

  const handleBackToList = () => {
    setSelectedTrack(null);
    setSessionResult(null);
    setAnswers({});
    setSubmitError(null);
  };

  const inPracticeOrReview = Boolean(selectedTrack || sessionResult);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href="/student"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-teal-600 transition-colors"
            >
              <span className="material-symbols-outlined text-base">arrow_back</span>
              Kembali ke Dashboard
            </Link>
            <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400">
              <PracticeIcon name="listening" size={32} />
              <span className="font-hanken font-bold text-xs uppercase tracking-widest">
                Listening Practice
              </span>
            </div>
            <h1 className="font-hanken text-3xl font-bold text-gray-900 dark:text-white">
              Latihan Pemahaman Audio
            </h1>
          </div>

          <div className="flex items-center gap-2 bg-white dark:bg-gray-850 p-1.5 rounded-2xl border border-gray-150 dark:border-gray-700 self-start">
            <button
              type="button"
              onClick={() => {
                handleBackToList();
                setActiveTab("browse");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "browse" && !inPracticeOrReview
                  ? "bg-teal-600 text-white"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              Daftar Audio
            </button>
            <button
              type="button"
              onClick={() => {
                handleBackToList();
                setActiveTab("history");
                void loadHistory();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                activeTab === "history" && !inPracticeOrReview
                  ? "bg-teal-600 text-white"
                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              Riwayat ({sessions.length})
            </button>
          </div>
        </div>

        {pageError && (
          <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="font-inter text-sm text-red-700 dark:text-red-300">{pageError}</p>
            <Link
              href="/student"
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold self-start sm:self-center"
            >
              Ke Dashboard
            </Link>
          </div>
        )}

        {isLoadingDetail ? (
          <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-12 flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin" />
            <p className="font-inter text-sm text-gray-500 dark:text-gray-400">
              Memuat latihan audio...
            </p>
          </div>
        ) : inPracticeOrReview ? (
          <ListeningPracticeView
            track={selectedTrack}
            result={sessionResult}
            answers={answers}
            onSelectAnswer={(qId, opt) =>
              setAnswers((prev) => ({ ...prev, [qId]: opt }))
            }
            onSubmit={handleSubmit}
            onRetry={handleRetry}
            onBack={handleBackToList}
            isSubmitting={isSubmitting}
            submitError={submitError}
          />
        ) : activeTab === "browse" ? (
          <ListeningTrackList
            tracks={tracks}
            onlyNew={onlyNew}
            onOnlyNewChange={setOnlyNew}
            levelFilter={levelFilter}
            categoryFilter={categoryFilter}
            onLevelChange={setLevelFilter}
            onCategoryChange={setCategoryFilter}
            onSelectTrack={handleSelectTrack}
            isLoading={isLoadingList}
          />
        ) : (
          <ComprehensionHistoryList
            sessions={sessions}
            categoryLabels={LISTENING_CATEGORY_LABELS}
            emptyTitle="Belum ada riwayat latihan Listening"
            emptyDescription="Selesaikan paket audio pertamamu untuk melihat skor, pembahasan, dan transkrip tersimpan di sini."
            onSelectSession={handleSelectHistorySession}
            onBrowse={() => setActiveTab("browse")}
          />
        )}
      </div>
    </div>
  );
}
