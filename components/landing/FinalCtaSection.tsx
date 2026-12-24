import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LANDING_ONLY } from "@/lib/landing-only";
import "./closing.css";

type FinalCtaSectionProps = {
  isAuthenticated: boolean;
  destination: string;
};

export default function FinalCtaSection({ isAuthenticated, destination }: FinalCtaSectionProps) {
  return (
    <section className="landing-final-section" aria-labelledby="final-cta-title">
      <div className="landing-container">
        <div className="final-poster">
          <div className="final-copy">
            <p className="landing-eyebrow">LANGKAH KECIL, ARAH YANG JELAS</p>
            <h2 id="final-cta-title">
              Mulai dari kemampuanmu
              <span className="final-heading-accent">hari ini.</span>
            </h2>
            <p className="final-lead">
              Kenali titik awalmu lewat tes penempatan enam skill, lalu bangun kebiasaan belajar
              yang lebih terarah.
            </p>
          </div>
          <div className="final-actions">
            <Link
              href={LANDING_ONLY ? "#demo-section" : destination}
              className="landing-button light"
            >
              {LANDING_ONLY ? "Lihat Demo" : isAuthenticated ? "Buka Dashboard" : "Mulai Tes"}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            {isAuthenticated || LANDING_ONLY ? (
              <a href="#ai-learning" className="landing-button ghost-light">
                Lihat Modul
              </a>
            ) : (
              <Link href="/login" className="landing-button ghost-light">
                Sudah punya akun? Masuk
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
