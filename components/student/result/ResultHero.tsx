export type Level = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

const LEVELS: Record<Level, { label: string; icon: string }> = {
  BEGINNER: { label: "Beginner", icon: "trending_up" },
  INTERMEDIATE: { label: "Intermediate", icon: "star_half" },
  ADVANCED: { label: "Advanced", icon: "workspace_premium" },
};

const RING_LENGTH = 2 * Math.PI * 42;

type ResultHeroProps = {
  totalScore: number;
  level: Level;
  levelDescription: string;
  cefrLevel: string;
  completedDate: string;
};

export default function ResultHero({
  totalScore,
  level,
  levelDescription,
  cefrLevel,
  completedDate,
}: ResultHeroProps) {
  const { label, icon } = LEVELS[level];

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-6 sm:p-8 md:p-12 text-white shadow-2xl">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div aria-hidden="true" className="absolute top-0 right-0 h-80 w-80 translate-x-40 -translate-y-40 rounded-full bg-white/5" />
      <div aria-hidden="true" className="absolute bottom-0 left-0 h-60 w-60 -translate-x-30 translate-y-30 rounded-full bg-white/5" />

      <div className="relative flex flex-col items-center gap-10 lg:flex-row">
        <div className="flex-1 space-y-5 text-center lg:text-left">
          <h1 className="sr-only">Level Anda {label}</h1>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/20 px-4 py-1.5 font-inter text-xs font-bold uppercase tracking-widest">
            <span aria-hidden="true" className="material-symbols-outlined text-sm">school</span>
            Hasil Placement Test PRISM
          </p>

          <div>
            <p className="font-inter text-xs font-bold uppercase tracking-widest text-blue-200">Skor Akhir Anda</p>
            <p className="mt-1 flex items-baseline justify-center gap-3 lg:justify-start">
              <span className="font-hanken text-7xl font-black tracking-tight md:text-8xl">{totalScore}</span>
              <span className="font-inter text-xl font-semibold text-blue-200">/ 100</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/20 px-5 py-2 font-hanken text-sm font-bold uppercase tracking-wider">
              <span aria-hidden="true" className="material-symbols-outlined text-base">{icon}</span>
              {label}
            </p>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 font-hanken text-sm font-bold">
              <span aria-hidden="true" className="material-symbols-outlined text-sm text-blue-200">language</span>
              CEFR {cefrLevel}
            </p>
          </div>

          <p className="mx-auto max-w-[56ch] font-inter text-base leading-relaxed text-blue-100 lg:mx-0">
            {levelDescription}
          </p>
          <p className="flex items-center justify-center gap-1.5 font-inter text-sm text-blue-200 lg:justify-start">
            <span aria-hidden="true" className="material-symbols-outlined text-sm">calendar_today</span>
            Diuji pada {completedDate}
          </p>
        </div>

        <div aria-hidden="true" className="relative h-44 w-44 shrink-0 md:h-52 md:w-52">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" fill="none" strokeWidth="8">
            <circle cx="50" cy="50" r="42" stroke="white" strokeOpacity="0.15" />
            {totalScore > 0 && (
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="white"
                strokeLinecap="round"
                strokeDasharray={`${(totalScore / 100) * RING_LENGTH} ${RING_LENGTH}`}
              />
            )}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="material-symbols-outlined text-4xl">{icon}</span>
            <span className="mt-1 font-hanken text-xs font-bold uppercase tracking-wider text-blue-100">{label}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
