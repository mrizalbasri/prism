import ScorePrism from "./ScorePrism";
import type { SkillScores } from "./skills";

type ResultHeroProps = {
  totalScore: number;
  levelLabel: string;
  levelDescription: string;
  cefrLevel: string;
  completedDate: string;
  scores: SkillScores;
};

export default function ResultHero({
  totalScore,
  levelLabel,
  levelDescription,
  cefrLevel,
  completedDate,
  scores,
}: ResultHeroProps) {
  return (
    <section className="overflow-hidden rounded-3xl bg-[#173454] text-white grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-10 lg:gap-6 items-center px-5 py-8 sm:p-10 lg:p-12">
      <div className="relative z-10">
        <p className="font-inter text-base text-blue-100">Hasil placement test, {completedDate}</p>
        <h1 className="mt-3 font-hanken text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]">
          Level Anda {levelLabel}
        </h1>
        <dl className="mt-8 flex flex-wrap gap-x-10 sm:gap-x-12 gap-y-6">
          <div className="flex flex-col-reverse gap-2">
            <dt className="font-inter text-sm text-blue-100">Skor total dari 100</dt>
            <dd className="font-hanken text-6xl sm:text-7xl font-bold leading-none">{totalScore}</dd>
          </div>
          <div className="flex flex-col-reverse gap-2">
            <dt className="font-inter text-sm text-blue-100">Perkiraan CEFR</dt>
            <dd className="font-hanken text-6xl sm:text-7xl font-bold leading-none">{cefrLevel}</dd>
          </div>
        </dl>
        <p className="mt-8 max-w-[44ch] font-inter text-base leading-relaxed text-blue-100">
          {levelDescription}
        </p>
      </div>
      <ScorePrism scores={scores} />
    </section>
  );
}
