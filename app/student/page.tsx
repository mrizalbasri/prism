"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { RadarChart } from "@/components/student/RadarChart";
import { WelcomeOverlay } from "@/components/student/WelcomeOverlay";
import { ScoringNotice, type ScoringStatus } from "@/components/student/ScoringNotice";
import { TokenForm } from "@/components/student/TokenForm";
import { StudyModules } from "@/components/student/StudyModules";
import { StatsSection } from "@/components/student/StatsSection";
import { ProgressTracker, TestHistoryItem } from "@/components/student/ProgressTracker";

type User = {
  id: string;
  fullName: string;
  email: string;
  cohort: string;
  major: string;
  hasModuleAccess: boolean;
  allowRetake: boolean;
};

type Result = {
  testAttemptId: string;
  completedAt: string;
  scores: {
    vocabulary: number;
    grammar: number;
    reading: number;
    writing: number;
    speaking: number;
    total?: number;
  };
  overallScore: number;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  levelDescription: string;
};

export default function StudentDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(false);
  const [scoringStatus, setScoringStatus] = useState<ScoringStatus | null>(null);
  const [tokenInput, setTokenInput] = useState("");
  const [isStartingRetake, setIsStartingRetake] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [testHistory, setTestHistory] = useState<TestHistoryItem[]>([]);
  const [learningStats, setLearningStats] = useState({
    vocabLearned: 0,
    writingCount: 0,
    speakingCount: 0,
    readingCount: 0,
    listeningCount: 0,
    streak: 0,
  });

  useEffect(() => {
    async function loadData() {
      try {
        // Load user info
        const userRes = await fetch("/api/auth/me");
        if (!userRes.ok) {
          router.push("/login");
          return;
        }
        const userData = await userRes.json();
        setUser(userData.user);

        // Load test result if available
        const resultRes = await fetch("/api/student/result");
        if (resultRes.ok) {
          const resultData = await resultRes.json();
          if (resultData.hasResult && resultData.result) {
            setResult(resultData.result);
          } else if (
            ["SUBMITTED", "PROCESSING"].includes(resultData.status) ||
            (resultData.status === "FAILED" && !userData.user.allowRetake)
          ) {
            setScoringStatus(resultData.status === "FAILED" ? "failed" : "processing");
          } else {
            // Show welcome screen instead of auto-redirect
            setShowWelcome(true);
          }
        } else {
          // Show welcome screen instead of auto-redirect
          setShowWelcome(true);
        }

        // Load real learning stats & test history in parallel
        const [statsRes, historyRes] = await Promise.all([
          fetch("/api/student/stats"),
          fetch("/api/student/history"),
        ]);

        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setLearningStats(statsData);
        }

        if (historyRes.ok) {
          const historyData = await historyRes.json();
          setTestHistory(historyData.history || []);
        }
      } catch (err) {
        console.error("Dashboard load data error:", err);
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, [router]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  async function handleRetakeTest() {
    const confirmRetake = window.confirm(
      "Apakah Anda yakin ingin mengulang Placement Test? Hasil tes Anda sebelumnya akan diarsipkan dan Anda dapat mengukur perkembangan kemampuan Anda melalui tes baru ini."
    );
    if (!confirmRetake) return;

    setIsStartingRetake(true);
    try {
      const res = await fetch("/api/test/start", { method: "POST" });
      if (res.ok) {
        router.push("/student/test");
      } else {
        const data = await res.json();
        alert(data.error || "Gagal memulai tes baru.");
        setIsStartingRetake(false);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan koneksi saat memulai tes.");
      setIsStartingRetake(false);
    }
  }

  async function handleVerifyToken(e: React.FormEvent) {
    e.preventDefault();
    setTokenError(null);
    setIsVerifying(true);

    try {
      const res = await fetch("/api/student/verify-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: tokenInput }),
      });

      const data = await res.json();

      if (!res.ok) {
        setTokenError(data.error || "Token tidak valid");
      } else {
        // Success
        if (user) {
          setUser({ ...user, hasModuleAccess: true });
        }
      }
    } catch {
      setTokenError("Terjadi kesalahan sistem");
    } finally {
      setIsVerifying(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="font-hanken font-bold text-blue-600 dark:text-blue-400">Memuat Dashboard...</p>
        </div>
      </div>
    );
  }

  const levelNameFormatted = result ? result.level.charAt(0) + result.level.slice(1).toLowerCase() : "";

  const levelColor = result?.level === "ADVANCED" ? "text-teal-800 dark:text-teal-300" : 
                     result?.level === "INTERMEDIATE" ? "text-amber-900 dark:text-amber-300" : 
                     "text-red-800 dark:text-red-300";

  const levelBg = result?.level === "ADVANCED" ? "bg-teal-100 dark:bg-teal-500/10" : 
                  result?.level === "INTERMEDIATE" ? "bg-[#ffe3ad] dark:bg-amber-500/10" : 
                  "bg-red-100 dark:bg-red-500/10";

  return (
    <div className="min-h-screen bg-white bg-[radial-gradient(ellipse_52%_420px_at_86%_0%,#d8f3f0_0%,transparent_70%),radial-gradient(ellipse_46%_360px_at_14%_0%,#ebf2fa_0%,transparent_72%)] dark:bg-gray-950 dark:bg-none text-gray-900 dark:text-gray-100 flex flex-col font-inter">
      {/* Header Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-primary/10 dark:border-gray-800 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <Link href="/" className="flex items-center">
            <Logo className="h-11 w-36" />
          </Link>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:block text-right">
              <p className="font-inter text-sm font-semibold text-primary dark:text-white">{user?.fullName}</p>
              <p className="font-inter text-xs text-gray-600 dark:text-gray-300">{user?.cohort} · {user?.major}</p>
            </div>
            
            <button 
              onClick={() => void handleLogout()}
              aria-label="Keluar"
              className="flex min-h-11 items-center gap-2 text-gray-600 hover:text-red-700 transition-colors font-inter text-sm font-semibold cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Welcome Section */}
        <div className="space-y-2">
          <h1 className="font-hanken text-4xl md:text-5xl font-bold tracking-tight text-primary dark:text-white">
            Selamat datang, {user?.fullName?.split(' ')[0]}!
          </h1>
          <p className="font-inter text-base text-gray-600 dark:text-gray-400">
            {result ? "Lihat hasil Anda dan lanjutkan latihan hari ini." : "Mulai dari tes, lalu lanjutkan dengan latihan yang sesuai."}
          </p>
        </div>
        {/* 1. KONDISI BELUM TES: Tampilkan Banner Placement Test Saja */}
        {!result && showWelcome && (
          <WelcomeOverlay onStartTest={() => router.push('/student/test')} />
        )}
        {scoringStatus && <ScoringNotice status={scoringStatus} />}

        {/* 2. KONDISI SUDAH TES: Tampilkan Hasil Ujian */}
        {result && (
          <div className="bg-white dark:bg-gray-850 rounded-3xl border border-primary/10 dark:border-gray-700 p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-fadeIn">
            {/* Left Result Details */}
            <div className="lg:col-span-7 space-y-6 w-full">
              <div className="space-y-2 text-left">
                <span className="text-sm font-semibold text-gray-600 dark:text-gray-400 block">
                  Hasil placement test Anda
                </span>
                <div className="flex items-baseline gap-2">
                  <h2 className="font-hanken text-7xl font-bold tracking-tight text-primary dark:text-white leading-none">
                    {Math.round(result.overallScore)}
                  </h2>
                  <span className="text-base text-gray-600 dark:text-gray-400">/ 100</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${levelBg} ${levelColor}`}>
                    {levelNameFormatted}
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Diuji pada {new Date(result.completedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </div>

              {/* Level summary */}
              <p className="max-w-prose font-inter text-base leading-relaxed text-gray-700 dark:text-gray-300">
                {result.levelDescription}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <Link 
                  href="/student/result"
                  className="inline-flex items-center gap-2 min-h-12 bg-blue-600 hover:bg-blue-700 text-white font-inter font-semibold text-sm px-6 rounded-full transition-colors group"
                >
                  Lihat detail hasil
                  <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </Link>

                {user?.allowRetake && (
                  <button
                    type="button"
                    onClick={handleRetakeTest}
                    disabled={isStartingRetake}
                    className="inline-flex items-center gap-2 min-h-12 border border-primary/20 dark:border-gray-700 bg-white dark:bg-gray-800 text-primary dark:text-gray-200 font-inter font-semibold text-sm px-6 rounded-full hover:bg-blue-50 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="material-symbols-outlined text-base">replay</span>
                    {isStartingRetake ? "Mempersiapkan Ujian..." : "Ambil Tes Ulang"}
                  </button>
                )}
              </div>
            </div>

            {/* Right Radar Chart Sub-component */}
            <div className="lg:col-span-5 w-full flex items-center justify-center">
              <RadarChart scores={{ ...result.scores, total: result.overallScore }} borderless />
            </div>
          </div>
        )}

        {/* 3. KONDISI SUDAH TES TAPI BELUM MEMILIKI AKSES MODUL: Tampilkan Form Input Token */}
        {result && !user?.hasModuleAccess && (
          <TokenForm
            tokenInput={tokenInput}
            setTokenInput={setTokenInput}
            onSubmit={handleVerifyToken}
            isVerifying={isVerifying}
            tokenError={tokenError}
          />
        )}

        {/* 4. KONDISI SUDAH TES DAN MEMILIKI AKSES MODUL: Tampilkan Modul Latihan & Statistik */}
        {result && user?.hasModuleAccess && (
          <>
            <StudyModules levelNameFormatted={levelNameFormatted} />
            <StatsSection
              vocabLearned={learningStats.vocabLearned}
              writingCount={learningStats.writingCount}
              speakingCount={learningStats.speakingCount}
              readingCount={learningStats.readingCount}
              listeningCount={learningStats.listeningCount}
              streak={learningStats.streak}
            />
          </>
        )}

        {/* 5. GRAFIK PERKEMBANGAN & KOMPARASI RETAKE */}
        {testHistory.length > 0 && (
          <ProgressTracker
            history={testHistory}
            allowRetake={user?.allowRetake}
            onRetakeTest={handleRetakeTest}
            isStartingRetake={isStartingRetake}
          />
        )}
      </main>
    </div>
  );
}
