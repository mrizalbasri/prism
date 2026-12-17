import { PracticeIcon, type PracticeArt } from "@/components/student/PracticeIcon";
import "./learning.css";

type LearningModule = {
  number: string;
  label: string;
  tag: string;
  title: string;
  description: string;
  art: PracticeArt;
  aiPowered?: boolean;
};

const MODULES: readonly LearningModule[] = [
  {
    number: "01",
    label: "Vocabulary",
    tag: "Flashcard",
    title: "Kosakata yang relevan.",
    description:
      "Perluas kosakata akademik lewat flashcard dan ulasan berkala. Bangun kebiasaan belajar, satu kata demi satu kata.",
    art: "vocabulary",
  },
  {
    number: "02",
    label: "Grammar",
    tag: "Tata Bahasa",
    title: "Struktur yang presisi.",
    description:
      "Asah ketepatan kalimat dengan pilihan ganda, koreksi kesalahan, dan latihan transformasi kalimat.",
    art: "grammar",
  },
  {
    number: "03",
    label: "Reading",
    tag: "Teks Akademik",
    title: "Pahami bacaan lebih tajam.",
    description:
      "Latih pemahaman teks kuliah dengan highlight bacaan, kosakata kunci, dan pembahasan jawaban lengkap.",
    art: "reading",
  },
  {
    number: "04",
    label: "Listening",
    tag: "Audio Adaptif",
    title: "Tangkap inti pembicaraan.",
    description:
      "Dengarkan percakapan dan materi kuliah dengan kontrol kecepatan audio serta transkrip setelah menjawab.",
    art: "listening",
  },
  {
    number: "05",
    label: "Writing",
    tag: "Umpan Balik AI",
    title: "Tulisan yang lebih terarah.",
    description:
      "Latih esai dan paragraf akademik dengan evaluasi AI untuk tata bahasa, isi, dan struktur dalam Bahasa Indonesia.",
    art: "writing",
    aiPowered: true,
  },
  {
    number: "06",
    label: "Speaking",
    tag: "Evaluasi AI",
    title: "Lebih percaya diri berbicara.",
    description:
      "Berlatih lewat skenario percakapan, diskusi, dan presentasi lalu kirim rekaman untuk umpan balik AI.",
    art: "speaking",
    aiPowered: true,
  },
];

const JOURNEY_STEPS = [
  { step: "01", text: "Kerjakan Placement Test" },
  { step: "02", text: "Lihat skor & level" },
  { step: "03", text: "Aktifkan token dosen" },
  { step: "04", text: "Mulai 6 modul latihan" },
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
            <p className="landing-eyebrow">02 / LANJUTKAN DENGAN LATIHAN</p>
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
            <article
              className={`learning-module${item.aiPowered ? " is-ai" : ""}`}
              key={item.number}
            >
              <div className="module-top">
                <span className="module-art" aria-hidden="true">
                  <PracticeIcon name={item.art} size={40} />
                </span>
                <div className="module-meta">
                  <span className={`module-tag${item.aiPowered ? " is-ai" : ""}`}>{item.tag}</span>
                  <span className="module-index">{item.number}</span>
                </div>
              </div>
              <p className="module-label">{item.label}</p>
              <h3>{item.title}</h3>
              <p className="module-desc">{item.description}</p>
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
