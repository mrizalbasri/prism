import FaqAccordion from "./FaqAccordion";
import "./faq.css";

export default function FaqSection() {
  return (
    <section id="faq" className="landing-section faq-section" aria-labelledby="faq-heading">
      <div className="landing-container faq-layout">
        <div className="section-copy faq-intro">
          <h2 id="faq-heading">
            Ada yang ingin
            <span className="heading-accent">kamu ketahui?</span>
          </h2>
          <p className="section-lead">
            Informasi seputar tes penempatan, durasi pengerjaan, hasil penilaian, dan akses modul
            belajar PRISM.
          </p>
          <p className="faq-campus">Gratis untuk mahasiswa President University Pekanbaru.</p>
        </div>
        <FaqAccordion />
      </div>
    </section>
  );
}
