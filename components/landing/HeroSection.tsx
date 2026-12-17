import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import HeroPrism from "./HeroPrism";
import "./hero.css";

type HeroSectionProps = {
  isAuthenticated: boolean;
  destination: string;
};

export default function HeroSection({ isAuthenticated, destination }: HeroSectionProps) {
  return (
    <section id="landing-hero" className="landing-hero" aria-labelledby="hero-title">
      <div className="landing-container">
        <div className="hero-copy">
          <h1 id="hero-title">Lihat enam sisi bahasa Inggrismu.</h1>
          <p className="hero-description">
            Ketahui mana yang sudah kuat dan mana yang perlu dilatih, lalu lanjutkan dengan latihan
            mandiri berbasis AI.
          </p>
          <div className="hero-actions">
            <Link href={destination} className="landing-button primary hero-primary-cta">
              {isAuthenticated ? "Buka Dashboard" : "Mulai Tes"}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <a href="#demo-section" className="landing-button secondary">
              <Play size={14} aria-hidden="true" />
              Lihat Demo
            </a>
          </div>
        </div>
      </div>
      <HeroPrism />
    </section>
  );
}
