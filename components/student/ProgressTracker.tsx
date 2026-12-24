"use client";

import { useMemo } from "react";
import { SKILLS } from "@/components/landing/HeroPrism";

export type TestHistoryItem = {
  attemptId: string;
  attemptNumber: number;
  completedAt: string;
  overallScore: number;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  cefrLevel: string;
  scores: {
    vocabulary: number;
    grammar: number;
    listening: number;
    reading: number;
    writing: number;
    speaking: number;
  };
};

interface ProgressTrackerProps {
  history: TestHistoryItem[];
  allowRetake?: boolean;
  onRetakeTest?: () => void;
  isStartingRetake?: boolean;
}

const SKILL_LABELS: Record<keyof TestHistoryItem["scores"], { name: string; icon: string; color: string }> = {
  vocabulary: { name: "Vocabulary", icon: "menu_book", color: SKILLS[0].color },
  grammar: { name: "Grammar", icon: "spellcheck", color: SKILLS[1].color },
  listening: { name: "Listening", icon: "headphones", color: SKILLS[2].color },
  reading: { name: "Reading", icon: "auto_stories", color: SKILLS[3].color },
  writing: { name: "Writing", icon: "edit_note", color: SKILLS[4].color },
  speaking: { name: "Speaking", icon: "mic", color: SKILLS[5].color },
};

export function ProgressTracker({
  history,
  allowRetake,
  onRetakeTest,
  isStartingRetake,
}: ProgressTrackerProps) {
  // Sort history chronologically (attemptNumber ascending)
  const sortedHistory = useMemo(() => {
    return [...history].sort((a, b) => a.attemptNumber - b.attemptNumber);
  }, [history]);

  const initialAttempt = sortedHistory[0];
  const latestAttempt = sortedHistory[sortedHistory.length - 1];
  const hasMultipleAttempts = sortedHistory.length > 1;

  // Score comparison stats
  const scoreDelta = useMemo(() => {
    if (!initialAttempt || !latestAttempt) return 0;
    return Math.round(latestAttempt.overallScore - initialAttempt.overallScore);
  }, [initialAttempt, latestAttempt]);

  const percentDelta = useMemo(() => {
    if (!initialAttempt || initialAttempt.overallScore === 0) return 0;
    return Math.round((scoreDelta / initialAttempt.overallScore) * 100);
  }, [initialAttempt, scoreDelta]);

  // Skill deltas and highest improved skill
  const skillAnalysis = useMemo(() => {
    if (!initialAttempt || !latestAttempt) return null;

    const skillsKeys = Object.keys(SKILL_LABELS) as (keyof TestHistoryItem["scores"])[];
    const deltas = skillsKeys.map((key) => {
      const initVal = initialAttempt.scores[key] || 0;
      const latestVal = latestAttempt.scores[key] || 0;
      const diff = Math.round(latestVal - initVal);
      return {
        key,
        name: SKILL_LABELS[key].name,
        icon: SKILL_LABELS[key].icon,
        color: SKILL_LABELS[key].color,
        initVal,
        latestVal,
        diff,
      };
    });

    // Sort by diff to find most improved
    const sortedByDiff = [...deltas].sort((a, b) => b.diff - a.diff);
    const mostImproved = sortedByDiff[0];
    const strongestSkill = [...deltas].sort((a, b) => b.latestVal - a.latestVal)[0];

    return {
      deltas,
      mostImproved,
      strongestSkill,
    };
  }, [initialAttempt, latestAttempt]);

  if (!sortedHistory || sortedHistory.length === 0) {
    return null;
  }

  return (
    <section className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-left">
          <h2 className="font-hanken text-2xl font-bold tracking-tight text-primary dark:text-white">
            Perkembangan skor
          </h2>
          <p className="font-inter text-sm text-gray-600 dark:text-gray-400">
            Bandingkan hasil placement test Anda dari waktu ke waktu.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {sortedHistory.length} tes selesai
          </span>
          {allowRetake && onRetakeTest && (
            <button
              onClick={onRetakeTest}
              disabled={isStartingRetake}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-inter font-semibold text-sm min-h-11 px-5 rounded-full transition-colors cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-sm">replay</span>
              {isStartingRetake ? "Memuat..." : "Tes Ulang"}
            </button>
          )}
        </div>
      </div>

      {/* 1. RETAKE COMPARISON CARD (Tampil jika >1 tes) */}
      {hasMultipleAttempts && (
        <div className="bg-primary dark:bg-blue-800 text-white rounded-3xl p-6 md:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 text-left">
              <span className="text-sm text-blue-100 block">
                Tes pertama dibanding tes terbaru
              </span>
              <h3 className="font-hanken text-2xl font-bold">
                {scoreDelta > 0 ? (
                  <span className="flex items-center gap-2 text-teal-300">
                    <span className="material-symbols-outlined text-3xl">trending_up</span>
                    Skor naik {scoreDelta} poin ({percentDelta >= 0 ? `+${percentDelta}%` : `${percentDelta}%`})
                  </span>
                ) : scoreDelta < 0 ? (
                  <span className="flex items-center gap-2 text-[#ffbf5e]">
                    <span className="material-symbols-outlined text-3xl">trending_down</span>
                    Skor turun {Math.abs(scoreDelta)} poin ({percentDelta}%)
                  </span>
                ) : (
                  <span className="flex items-center gap-2 text-blue-100">
                    <span className="material-symbols-outlined text-3xl">horizontal_rule</span>
                    Skor tidak berubah
                  </span>
                )}
              </h3>
              <p className="font-inter text-sm text-blue-100 max-w-xl leading-relaxed">
                {scoreDelta > 0
                  ? "Kerja bagus! Pembelajaran mandiri Anda menunjukkan hasil nyata pada tes terbaru ini."
                  : "Tetap semangat! Gunakan modul latihan harian untuk memperkuat bagian yang masih perlu ditingkatkan."}
              </p>
            </div>

            {/* Comparison Badges */}
            <div className="flex items-center gap-4 justify-around">
              <div className="text-center px-3">
                <span className="text-sm text-blue-100 block">Tes pertama</span>
                <span className="font-hanken text-4xl font-bold text-white">{Math.round(initialAttempt.overallScore)}</span>
                <span className="text-sm text-blue-100 block">{initialAttempt.cefrLevel}</span>
              </div>

              <div className="h-10 w-px bg-white/20"></div>

              <div className="text-center px-3">
                <span className="text-sm text-blue-100 block">Tes terbaru</span>
                <span className="font-hanken text-4xl font-bold text-teal-300">{Math.round(latestAttempt.overallScore)}</span>
                <span className="text-sm text-blue-100 block">{latestAttempt.cefrLevel}</span>
              </div>
            </div>
          </div>

          {/* Skill Breakdown Comparison Grid */}
          {skillAnalysis && (
            <div className="pt-4 border-t border-white/10 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                {skillAnalysis.deltas.map((skill) => (
                  <div
                    key={skill.key}
                    className="space-y-2 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-lg" style={{ color: skill.color }} aria-hidden="true">{skill.icon}</span>
                        <span className="font-inter text-sm font-semibold text-white">{skill.name}</span>
                      </div>
                      <span
                        className={`text-sm font-semibold ${
                          skill.diff > 0
                            ? "text-teal-300"
                            : skill.diff < 0
                            ? "text-[#ffbf5e]"
                            : "text-blue-100"
                        }`}
                      >
                        {skill.diff > 0 ? `+${skill.diff}` : skill.diff}
                      </span>
                    </div>

                    <div className="flex items-baseline justify-between pt-1">
                      <span className="text-sm text-blue-100">Awal {Math.round(skill.initVal)}</span>
                      <span className="text-sm font-semibold text-white">Terbaru {Math.round(skill.latestVal)}</span>
                    </div>

                    {/* Simple Progress Bar comparing initial vs latest */}
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden flex">
                      <div
                        className="h-full opacity-50"
                        style={{ width: `${Math.min(100, skill.initVal, skill.latestVal)}%`, backgroundColor: skill.color }}
                      />
                      <div
                        className="h-full"
                        style={{ width: `${Math.max(0, Math.min(100, skill.latestVal - skill.initVal))}%`, backgroundColor: skill.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. SCORE TREND CHART CARD */}
      <div className="bg-white dark:bg-gray-850 rounded-3xl border border-primary/10 dark:border-gray-700 p-6 md:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="text-left">
            <h3 className="font-hanken text-xl font-bold text-primary dark:text-white">
              Riwayat placement test
            </h3>
          </div>
        </div>

        {/* SVG Responsive Line Chart */}
        <div className="relative pt-4 pb-2">
          <div className="h-56 w-full flex items-end justify-between gap-2 md:gap-6 px-4 pb-8 border-b border-primary/10 dark:border-gray-700">
            {sortedHistory.map((item, idx) => {
              const heightPercent = Math.max(10, Math.min(100, item.overallScore));
              const dateFormatted = new Date(item.completedAt).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
              });

              return (
                <div key={item.attemptId} className="flex-1 flex flex-col items-center gap-2 group relative">
                  {/* Tooltip on Hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-12 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-lg pointer-events-none whitespace-nowrap z-10">
                    Sesi #{item.attemptNumber}: {Math.round(item.overallScore)} Poin ({item.cefrLevel})
                  </div>

                  <span className="font-hanken font-bold text-lg leading-none text-primary dark:text-gray-200">
                    {Math.round(item.overallScore)}
                  </span>

                  {/* Bar Visual */}
                  <div className="w-full max-w-[48px] bg-gray-100 dark:bg-gray-800 rounded-t-xl overflow-hidden h-40 flex items-end p-1">
                    <div
                      className={`w-full rounded-t-lg transition-all duration-500 ${
                        idx === sortedHistory.length - 1
                          ? "bg-teal-500"
                          : "bg-blue-200 dark:bg-gray-600"
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>

                  <span className="font-inter text-sm text-gray-600 dark:text-gray-400">
                    {dateFormatted}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Attempt History List */}
        <div className="space-y-3">
          <div className="divide-y divide-gray-100 dark:divide-gray-800 border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden">
            {sortedHistory.map((item) => (
              <div
                key={item.attemptId}
                className="p-4 bg-white dark:bg-gray-850 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-3 text-left">
                  <div>
                    <h5 className="font-inter font-semibold text-sm text-primary dark:text-white">
                      Tes ke-{item.attemptNumber}
                    </h5>
                    <p className="font-inter text-sm text-gray-600 dark:text-gray-400">
                      {new Date(item.completedAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="font-hanken font-bold text-xl text-primary dark:text-white block leading-none">
                      {Math.round(item.overallScore)}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{item.cefrLevel}</span>
                  </div>
                  <span
                    className={`hidden sm:inline px-3 py-1 rounded-full text-sm font-semibold capitalize ${
                      item.level === "ADVANCED"
                        ? "bg-teal-100 text-teal-800 dark:bg-teal-500/10"
                        : item.level === "INTERMEDIATE"
                        ? "bg-[#ffe3ad] text-amber-900 dark:bg-amber-500/10"
                        : "bg-red-100 text-red-800 dark:bg-red-500/10"
                    }`}
                  >
                    {item.level.toLowerCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
