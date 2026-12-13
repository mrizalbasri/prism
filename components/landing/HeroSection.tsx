import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import HeroAppPreview from "./HeroAppPreview";
import "./hero.css";

type HeroSectionProps = {
  isAuthenticated: boolean;
  destination: string;
};

export default function HeroSection({ isAuthenticated, destination }: HeroSectionProps) {
  return (
    <section id="landing-hero" className="landing-hero" aria-labelledby="hero-title">
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="landing-container hero-centered">
        <div className="hero-copy">
          <h1 id="hero-title">
            Temukan level
            <span>bahasa Inggrismu.</span>
          </h1>
          <p className="hero-description">
            Placement test enam skill dan latihan mandiri berbasis AI.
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

        <HeroAppPreview />
      </div>
    </section>
  );
}
