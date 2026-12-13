import { Check, Headphones, PenLine } from "lucide-react";
import PlacementTestPreview from "./PlacementTestPreview";
import "./assessment.css";

const PILLARS = [
  {
    title: "Enam skill, satu gambaran utuh",
    description: "Gabungan soal objektif, bacaan, audio, tulisan esai, dan respons lisan dalam satu alur tes.",
    Icon: Headphones,
  },
  {
    title: "Hasil yang mudah dipahami",
    description: "Lihat skor per skill, level kemampuan, serta area spesifik yang perlu kamu prioritaskan.",
    Icon: Check,
  },
  {
    title: "Umpan balik untuk berkembang",
    description: "Penilaian AI membantu mengevaluasi jawaban writing dan speaking secara terstruktur.",
    Icon: PenLine,
  },
];

export default function AssessmentSection() {
  return (
    <section
      id="placement-test"
      className="landing-section assessment-section"
      aria-labelledby="assessment-heading"
    >
      <div className="landing-container assessment-layout">
        <div className="section-copy">
          <p className="landing-eyebrow">01 / KENALI TITIK AWALMU</p>
          <h2 id="assessment-heading">
            Satu tes.
            <span className="heading-accent">Enam sudut pandang.</span>
          </h2>
          <p className="section-lead">
            Bahasa Inggris lebih dari sekadar tata bahasa. Lihat peta kemampuanmu secara menyeluruh
            melalui Vocabulary, Grammar, Listening, Reading, Writing, dan Speaking.
          </p>
          <ul className="assessment-features">
            {PILLARS.map(({ title, description, Icon }) => (
              <li key={title}>
                <span className="feature-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="assessment-preview">
          <PlacementTestPreview />
        </div>
      </div>
    </section>
  );
}
