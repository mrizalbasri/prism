type Level = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";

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

export default function StudyGuidance({ level }: { level: Level }) {
  const guidance = GUIDANCE[level];

  return (
    <aside className="lg:sticky lg:top-28">
      <h2 className="font-hanken text-2xl font-bold tracking-tight text-primary text-balance">
        {guidance.title}
      </h2>
      <p className="mt-3 max-w-prose font-inter text-base leading-relaxed text-gray-600">
        {guidance.description}
      </p>
      <ul className="mt-6 space-y-4 max-w-prose list-disc pl-5 marker:text-teal-700">
        {guidance.tips.map((tip) => (
          <li key={tip} className="pl-1 font-inter text-base leading-relaxed text-gray-700">
            {tip}
          </li>
        ))}
      </ul>
    </aside>
  );
}
