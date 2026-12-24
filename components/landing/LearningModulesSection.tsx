import { PracticeIcon, type PracticeArt } from "@/components/student/PracticeIcon";
import { SKILLS } from "./HeroPrism";
import "./learning.css";

type LearningModule = {
  label: string;
  title: string;
  description: string;
  art: PracticeArt;
};

const MODULES: readonly LearningModule[] = [
  {
    label: "Vocabulary",
    title: "Kosakata yang relevan.",
    description:
      "Perluas kosakata akademik lewat flashcard dan ulasan berkala. Bangun kebiasaan belajar, satu kata demi satu kata.",
    art: "vocabulary",
  },
  {
    label: "Grammar",
    title: "Struktur yang presisi.",
    description:
      "Asah ketepatan kalimat dengan pilihan ganda, koreksi kesalahan, dan latihan transformasi kalimat.",
    art: "grammar",
  },
  {
    label: "Reading",
    title: "Pahami bacaan lebih tajam.",
    description:
      "Latih pemahaman teks kuliah dengan highlight bacaan, kosakata kunci, dan pembahasan jawaban lengkap.",
    art: "reading",
  },
  {
    label: "Listening",
    title: "Tangkap inti pembicaraan.",
    description:
      "Dengarkan percakapan dan materi kuliah dengan kontrol kecepatan audio serta transkrip setelah menjawab.",
    art: "listening",
  },
  {
    label: "Writing",
    title: "Tulisan yang lebih terarah.",
    description:
      "Latih esai dan paragraf akademik dengan evaluasi AI untuk tata bahasa, isi, dan struktur dalam Bahasa Indonesia.",
    art: "writing",
  },
  {
    label: "Speaking",
    title: "Lebih percaya diri berbicara.",
    description:
      "Berlatih lewat skenario percakapan, diskusi, dan presentasi lalu kirim rekaman untuk umpan balik AI.",
    art: "speaking",
  },
];

const SKILL_COLORS = Object.fromEntries(SKILLS.map(({ name, color }) => [name, color]));

const JOURNEY_STEPS = [
  { step: 1, text: "Kerjakan Placement Test" },
  { step: 2, text: "Lihat skor & level" },
  { step: 3, text: "Aktifkan token dosen" },
  { step: 4, text: "Mulai 6 modul latihan" },
] as const;

export default function LearningModulesSection() {
  return (
    <section
      id="ai-learning"
      className="landing-section learning-section"
      aria-labelledby="learning-heading"
    >
      <div className="landing-container">
        <div className="section-heading">
          <div>
            <h2 id="learning-heading">
              Hasil tes adalah awal.
              <span className="heading-accent">Belajar jadi langkah berikutnya.</span>
            </h2>
          </div>
          <p className="section-lead">
            Aktifkan akses modul dengan token dari dosen. Pilih dari enam latihan terfokus sesuai
            kemampuan bahasa Inggris yang ingin kamu tingkatkan.
          </p>
        </div>

        <div className="learning-modules">
          {MODULES.map((item) => (
            <article className="learning-module" key={item.label}>
              <div className="module-top" style={{ backgroundColor: SKILL_COLORS[item.label] }}>
                <p className="module-label">{item.label}</p>
                <PracticeIcon name={item.art} size={64} />
              </div>
              <div className="module-body">
                <h3>{item.title}</h3>
                <p className="module-desc">{item.description}</p>
              </div>
            </article>
          ))}
        </div>

        <ol className="learning-flow" aria-label="Alur belajar di PRISM">
          {JOURNEY_STEPS.map((item) => (
            <li key={item.step}>
              <span>{item.step}</span>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
