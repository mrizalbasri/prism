import { PracticeIcon } from '@/components/student/PracticeIcon';
import React from 'react';
import Link from 'next/link';

interface StudyModulesProps {
  levelNameFormatted: string;
}

export function StudyModules({ levelNameFormatted }: StudyModulesProps) {
  const learningModules = [
    {
      title: "Vocabulary Learning",
      description: "Pelajari kosakata akademik baru dengan sistem flashcard dan spaced repetition.",
      icon: "vocabulary",
      href: "/student/vocabulary"
    },
    {
      title: "Grammar Practice",
      description: "Kuasai tata bahasa Inggris dengan soal pilihan ganda, koreksi kesalahan, dan transformasi kalimat.",
      icon: "grammar",
      href: "/student/grammar"
    },
    {
      title: "Listening Practice",
      description: "Latih pemahaman percakapan dan kuliah kampus dengan pemutar audio adaptif, kontrol kecepatan, dan transkrip.",
      icon: "listening",
      href: "/student/listening"
    },
    {
      title: "Reading Practice",
      description: "Asah pemahaman teks akademik dengan fitur highlight bacaan, kosakata kunci, dan pembahasan lengkap.",
      icon: "reading",
      href: "/student/reading"
    },
    {
      title: "Writing Practice",
      description: "Latih kemampuan menulis esai akademik dengan umpan balik dan penilaian dari AI.",
      icon: "writing",
      href: "/student/writing"
    },
    {
      title: "Speaking Practice",
      description: "Praktikkan kelancaran berbicara lisan dengan simulasi skenario nyata dan penilaian AI.",
      icon: "speaking",
      href: "/student/speaking"
    }
  ] as const;

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-hanken text-2xl font-bold tracking-tight text-primary dark:text-white flex items-center gap-2">
          <PracticeIcon name="kingfisher" size={44} />
          Modul Pembelajaran Mandiri
        </h2>
        <span className="shrink-0 rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-teal-800 dark:bg-gray-800 dark:text-teal-300">
          Level {levelNameFormatted}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {learningModules.map((module, idx) => {
          const cardContent = (
            <>
              <div>
                <PracticeIcon name={module.icon} size={56} className="mb-5 motion-safe:transition-transform motion-safe:group-hover:-translate-y-1" />

                <h3 className="font-hanken text-xl font-bold text-primary dark:text-white mb-2">
                  {module.title}
                </h3>
                
                <p className="font-inter text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                  {module.description}
                </p>
              </div>
              
              <div className="flex items-center gap-2 text-teal-800 dark:text-teal-300 font-inter text-sm font-semibold">
                Mulai Latihan
                <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </div>
            </>
          );

          return (
            <Link
              key={idx}
              href={module.href}
              className="group bg-white dark:bg-gray-850 rounded-3xl border border-primary/10 dark:border-gray-700 p-6 transition-colors hover:border-teal-700/50 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-teal-700 flex flex-col justify-between"
            >
              {cardContent}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
