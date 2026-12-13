import { GraduationCap } from "lucide-react";
import FaqAccordion from "./FaqAccordion";
import "./faq.css";

export default function FaqSection() {
  return (
    <section id="faq" className="landing-section faq-section" aria-labelledby="faq-heading">
      <div className="landing-container faq-layout">
        <div className="section-copy faq-intro">
          <p className="landing-eyebrow">04 / SEBELUM MULAI</p>
          <h2 id="faq-heading">
            Ada yang ingin
            <span className="heading-accent">kamu ketahui?</span>
          </h2>
          <p className="section-lead">
            Informasi seputar tes penempatan, durasi pengerjaan, hasil penilaian, dan akses modul
            belajar PRISM.
          </p>
          <div className="faq-campus-card">
            <span className="faq-campus-icon" aria-hidden="true">
              <GraduationCap size={19} />
            </span>
            <div>
              <strong>Khusus Civitas Akademika</strong>
              <p>Gratis untuk mahasiswa President University Pekanbaru.</p>
            </div>
          </div>
        </div>
        <FaqAccordion />
      </div>
    </section>
  );
}
