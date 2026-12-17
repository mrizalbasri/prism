import { PenLine } from "lucide-react";
import InteractiveDemo from "./InteractiveDemo";
import "./demo.css";

const FOCUS_AREAS = ["Tense", "Article", "Preposition", "Struktur Kalimat"] as const;

export default function DemoSection() {
  return (
    <section
      id="demo-section"
      className="landing-section demo-section"
      aria-labelledby="demo-heading"
    >
      <div className="landing-container demo-layout">
        <div className="section-copy">
          <p className="landing-eyebrow">03 / LIHAT CARA KERJANYA</p>
          <h2 id="demo-heading">
            Bukan hanya koreksi.
            <span className="heading-accent">Pahami alasannya.</span>
          </h2>
          <p className="section-lead">
            Umpan balik yang berguna menjelaskan apa yang perlu diperbaiki dan mengapa. Jelajahi
            contoh koreksi writing lengkap dengan penjelasan dalam Bahasa Indonesia.
          </p>
          <ul className="demo-tags" aria-label="Aspek yang dianalisis">
            {FOCUS_AREAS.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
          <div className="demo-note">
            <span className="demo-note-icon" aria-hidden="true">
              <PenLine size={18} />
            </span>
            <p>
              Demo memakai contoh yang telah disiapkan. Penilaian tulisanmu sendiri tersedia di
              modul Writing setelah akses kelas diaktifkan.
            </p>
          </div>
        </div>
        <InteractiveDemo />
      </div>
    </section>
  );
}
