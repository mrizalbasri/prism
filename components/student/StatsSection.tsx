import React from 'react';

interface StatsSectionProps {
  vocabLearned: number;
  writingCount: number;
  speakingCount: number;
  readingCount?: number;
  listeningCount?: number;
  streak: number;
}

export function StatsSection({
  vocabLearned,
  writingCount,
  speakingCount,
  readingCount = 0,
  listeningCount = 0,
  streak,
}: StatsSectionProps) {
  const stats = [
    { label: "Kata dipelajari", score: vocabLearned },
    { label: "Sesi listening", score: listeningCount },
    { label: "Sesi reading", score: readingCount },
    { label: "Esai ditulis", score: writingCount },
    { label: "Sesi speaking", score: speakingCount },
    { label: "Hari beruntun", score: streak },
  ];

  return (
    <section className="bg-white dark:bg-gray-850 rounded-3xl border border-primary/10 dark:border-gray-700 p-6 md:p-8 animate-fadeIn">
      <h2 className="font-hanken text-xl font-bold text-primary dark:text-white mb-6">
        Aktivitas belajar Anda
      </h2>
      <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-7">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse justify-end gap-1">
            <dt className="font-inter text-sm text-gray-600 dark:text-gray-400">{stat.label}</dt>
            <dd className="font-hanken text-4xl font-bold leading-none text-primary dark:text-white">{stat.score}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
