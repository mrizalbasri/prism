import InteractiveDemo from "./InteractiveDemo";
import "./demo.css";

export default function DemoSection() {
  return (
    <section
      id="demo-section"
      className="landing-section demo-section"
      aria-labelledby="demo-heading"
    >
      <div className="landing-container demo-layout">
        <div className="section-copy">
          <h2 id="demo-heading">
            Bukan hanya koreksi.
            <span className="heading-accent">Pahami alasannya.</span>
          </h2>
          <p className="section-lead">
            Umpan balik yang berguna menjelaskan apa yang perlu diperbaiki dan mengapa. Jelajahi
            contoh koreksi tense, article, preposition, dan struktur kalimat dalam Bahasa Indonesia.
          </p>
          <p className="demo-note">
            Demo memakai contoh yang telah disiapkan. Penilaian tulisanmu sendiri tersedia di modul
            Writing setelah akses kelas diaktifkan.
          </p>
        </div>
        <InteractiveDemo />
      </div>
    </section>
  );
}
