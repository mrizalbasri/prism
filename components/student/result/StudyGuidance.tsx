import type { Level } from "./ResultHero";

const GUIDANCE: Record<Level, { title: string; description: string; tips: string[] }> = {
  BEGINNER: {
    title: "Bangun fondasi yang kuat",
    description:
      "Kemampuan bahasa Inggris Anda masih di tahap awal. Utamakan kosakata dan tata bahasa dasar secara konsisten.",
    tips: [
      "Pelajari tata bahasa dasar dan pola kalimat sederhana setiap hari.",
      "Latih kosakata akademik dengan flashcard di modul Vocabulary.",
      "Dengarkan audio bahasa Inggris dengan bantuan subtitle.",
      "Tulis kalimat sederhana dan minta umpan balik AI.",
    ],
  },
  INTERMEDIATE: {
    title: "Tingkatkan konsistensi dan rasa percaya diri",
    description:
      "Pemahaman Anda sudah cukup baik. Saatnya melatih ungkapan formal dan komunikasi akademik.",
    tips: [
      "Tulis satu esai terstruktur setiap minggu di modul Writing.",
      "Ikuti diskusi akademik dan presentasikan topik dalam bahasa Inggris.",
      "Baca artikel jurnal ilmiah dan berita internasional.",
      "Perlancar intonasi lisan Anda di modul Speaking.",
    ],
  },
  ADVANCED: {
    title: "Pertajam ketepatan bahasa akademik",
    description:
      "Kemampuan Anda sudah sangat baik. Fokus pada kefasihan dan kosakata khusus bidang studi Anda.",
    tips: [
      "Baca publikasi riset, jurnal internasional, dan teks yang kompleks.",
      "Tulis makalah akademik formal dengan pilihan kata yang tepat.",
      "Ikuti webinar internasional dan berbicara aktif tanpa teks bantu.",
      "Bantu teman yang masih kesulitan dengan bahasa Inggris.",
    ],
  },
};

const LEVEL_COLORS: Record<Level, { box: string; tile: string; accent: string }> = {
  BEGINNER: { box: "border-red-200 bg-red-50", tile: "border-red-200 bg-red-100", accent: "text-red-700" },
  INTERMEDIATE: { box: "border-yellow-200 bg-yellow-50", tile: "border-yellow-200 bg-yellow-100", accent: "text-yellow-800" },
  ADVANCED: { box: "border-green-200 bg-green-50", tile: "border-green-200 bg-green-100", accent: "text-green-800" },
};

export default function StudyGuidance({ level }: { level: Level }) {
  const guidance = GUIDANCE[level];
  const colors = LEVEL_COLORS[level];

  return (
    <section aria-labelledby="guidance-heading" className={`rounded-3xl border-2 p-6 sm:p-8 md:p-10 ${colors.box}`}>
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${colors.tile} ${colors.accent}`}
        >
          <span className="material-symbols-outlined text-2xl">lightbulb</span>
        </span>
        <div>
          <h2 id="guidance-heading" className={`font-hanken text-2xl font-bold ${colors.accent}`}>
            {guidance.title}
          </h2>
          <p className="mt-1 max-w-prose font-inter text-base leading-relaxed text-gray-700">{guidance.description}</p>
        </div>
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 border-t border-gray-900/10 pt-6 md:grid-cols-2">
        {guidance.tips.map((tip) => (
          <li key={tip} className="flex items-start gap-3 font-inter text-base leading-relaxed text-gray-700">
            <span aria-hidden="true" className={`material-symbols-outlined mt-0.5 shrink-0 text-lg ${colors.accent}`}>
              check_circle
            </span>
            {tip}
          </li>
        ))}
      </ul>
    </section>
  );
}
