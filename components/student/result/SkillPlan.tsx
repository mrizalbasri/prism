import Link from "next/link";
import { PracticeIcon } from "@/components/student/PracticeIcon";
import { getSkillResults, type SkillKey, type SkillScores } from "./skills";

// One suggestion per level: beginner, intermediate, advanced.
const SUGGESTIONS: Record<SkillKey, readonly [string, string, string]> = {
  vocabulary: [
    "Perluas kosakata dasar dengan flashcard, sedikit demi sedikit setiap hari.",
    "Lanjutkan ke kosakata akademik tingkat menengah ke atas lewat flashcard.",
    "Pelajari kosakata akademik yang lebih jarang dipakai dan ungkapan idiomatik.",
  ],
  grammar: [
    "Kuasai dulu tenses dasar dan kesesuaian subjek dengan kata kerja.",
    "Dalami kalimat kompleks, adjective clause, dan conditional sentences.",
    "Pertahankan ketepatan Anda sambil melatih variasi struktur kalimat formal.",
  ],
  listening: [
    "Dengarkan percakapan pendek dengan kecepatan pelan sambil membaca transkrip.",
    "Latih menyimak kuliah singkat dan menjawab pertanyaan tanpa melihat transkrip.",
    "Biasakan telinga dengan beragam aksen, misalnya Inggris, Australia, dan Amerika.",
  ],
  reading: [
    "Baca artikel pendek secara rutin dan latih menemukan ide pokok tiap paragraf.",
    "Naik ke esai akademik yang lebih panjang dan latih menarik simpulan tersirat.",
    "Tantang diri dengan jurnal ilmiah dan artikel penelitian yang kompleks.",
  ],
  writing: [
    "Tulis paragraf sederhana dengan kalimat yang utuh dan jelas.",
    "Susun esai lengkap dan latih perpindahan antarparagraf yang mulus.",
    "Pertajam argumen dan perkaya pilihan kata agar tulisan makin padu.",
  ],
  speaking: [
    "Latih pengucapan kosakata dasar dengan suara lantang.",
    "Latih berbicara lancar tanpa banyak jeda lewat skenario percakapan.",
    "Asah intonasi dan ekspresi dalam percakapan yang lebih panjang.",
  ],
};

// Same limits as getProficiencyLevel in lib/scoring.ts, which can only run on the server.
function getSuggestion(key: SkillKey, score: number) {
  return SUGGESTIONS[key][score < 50 ? 0 : score < 75 ? 1 : 2];
}

export default function SkillPlan({ scores }: { scores: SkillScores }) {
  const skills = getSkillResults(scores).sort((a, b) => a.score - b.score);

  return (
    <section aria-labelledby="skill-plan-heading">
      <h2 id="skill-plan-heading" className="font-hanken text-3xl font-bold tracking-tight text-primary">
        Mulai dari skor terendah
      </h2>
      <p className="mt-2 font-inter text-base text-gray-600">
        Skill diurutkan dari skor paling rendah, supaya jelas harus mulai dari mana.
      </p>
      <ol className="mt-6 divide-y divide-primary/10 rounded-3xl border border-primary/10 bg-white px-5 sm:px-8">
        {skills.map((skill, index) => (
          <li
            key={skill.key}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 sm:gap-x-6 gap-y-3 py-6"
          >
            <PracticeIcon name={skill.key} size={52} className="sm:row-span-3 sm:self-start" />
            <h3 className="font-hanken text-xl font-bold text-primary">{skill.name}</h3>
            <p className="sm:row-span-3 font-hanken text-3xl sm:text-4xl font-bold leading-none text-primary">
              <span className="sr-only">Skor </span>
              {skill.score}
            </p>
            <p className="col-span-3 sm:col-span-1 sm:col-start-2 max-w-prose font-inter text-base leading-relaxed text-gray-600">
              {getSuggestion(skill.key, skill.score)}
            </p>
            <Link
              href={`/student/${skill.key}`}
              className={`col-span-3 sm:col-span-1 sm:col-start-2 justify-self-start mt-1 inline-flex min-h-11 items-center rounded-full px-5 font-inter text-sm font-semibold transition-colors ${
                index === 0
                  ? "bg-primary text-white hover:bg-blue-700"
                  : "border border-primary/20 text-primary hover:bg-blue-50"
              }`}
            >
              Latih {skill.name}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
