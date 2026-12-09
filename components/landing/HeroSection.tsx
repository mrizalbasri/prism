import Link from "next/link";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import HeroAppPreview from "./HeroAppPreview";
import "./hero.css";

type HeroSectionProps = { user: { fullName: string; role: string } | null };

export default function HeroSection({ user }: HeroSectionProps) {
  const destination = user ? (user.role === "ADMIN" ? "/admin/dashboard" : "/student") : "/register";

  return (
    <section className="landing-hero" aria-labelledby="hero-title">
      <div className="landing-container hero-layout">
        <div className="hero-copy">
          <p className="hero-kicker">Tes Penempatan Bahasa Inggris</p>
          <h1 id="hero-title">
            Temukan level <span>bahasa Inggrismu.</span>
          </h1>
          <p className="hero-description">
            Ikuti tes penempatan, lihat hasil enam skill, lalu mulai latihan sesuai kemampuanmu.
          </p>
          <div className="hero-actions">
            <Link href={destination} className="landing-button primary">
              {user ? "Buka Dashboard" : "Mulai Tes"}
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <a href="#demo-section" className="landing-button secondary">
              <Play size={14} aria-hidden="true" />
              Lihat Demo
            </a>
          </div>
          <p className="hero-feedback-note">
            <Sparkles size={17} aria-hidden="true" />
            Umpan balik AI dalam Bahasa Indonesia
          </p>
        </div>
        <HeroAppPreview />
      </div>
    </section>
  );
}
