import { SKILLS, type SkillScores } from "./skills";

export default function SkillScoreCards({ scores }: { scores: SkillScores }) {
  return (
    <section aria-labelledby="skill-scores-heading">
      <h2
        id="skill-scores-heading"
        className="flex items-center gap-3 font-hanken text-2xl font-bold text-gray-900"
      >
        <span aria-hidden="true" className="material-symbols-outlined text-gray-500">analytics</span>
        Analisis Kompetensi per Bidang
      </h2>
      <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {SKILLS.map(({ key, name, icon, tile, bar }) => {
          const score = Math.round(scores[key] ?? 0);
          return (
            <li key={key} className="rounded-2xl border border-gray-150 bg-white p-5 sm:p-6">
              <span
                aria-hidden="true"
                className={`flex h-11 w-11 items-center justify-center rounded-xl border ${tile}`}
              >
                <span className="material-symbols-outlined text-xl">{icon}</span>
              </span>
              <h3 className="mt-4 font-inter text-sm font-semibold text-gray-600">{name}</h3>
              <p className="mt-1 font-hanken text-3xl font-black text-gray-900">
                {score}
                <span className="ml-0.5 text-base font-semibold text-gray-500">%</span>
              </p>
              <div aria-hidden="true" className="mt-4 h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div className={`h-full rounded-full ${bar}`} style={{ width: `${score}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
