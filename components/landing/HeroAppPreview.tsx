import type { CSSProperties } from "react";
import Image from "next/image";
import { ChartNoAxesColumnIncreasing } from "lucide-react";

const SKILLS = [
  { name: "Vocabulary", score: 80 },
  { name: "Grammar", score: 70 },
  { name: "Listening", score: 75 },
  { name: "Reading", score: 80 },
  { name: "Writing", score: 65 },
  { name: "Speaking", score: 60 },
];
const TOTAL_SCORE = 72;

export default function HeroAppPreview() {
  return (
    <figure className="hero-preview" aria-labelledby="hero-preview-caption">
      <Image
        className="hero-prism"
        src="/prism-hero.webp"
        width={1200}
        height={800}
        sizes="(min-width: 1248px) 690px, (min-width: 896px) 57vw, (min-width: 656px) 608px, 94vw"
        alt=""
        loading="eager"
        fetchPriority="high"
      />
      <div className="hero-report">
        <div className="hero-report-header">
          <ChartNoAxesColumnIncreasing size={19} aria-hidden="true" />
          <h2>Hasil Tes Penempatan</h2>
          <span id="hero-preview-caption" className="hero-report-caption">Contoh hasil</span>
        </div>

        <div className="hero-report-body">
          <div className="hero-report-summary">
            <div className="hero-report-total">
              <div className="hero-score-ring" style={{ "--total-score": `${TOTAL_SCORE}%` } as CSSProperties} aria-hidden="true" />
              <div>
                <p>Skor keseluruhan</p>
                <div className="hero-report-score">
                  <strong>{TOTAL_SCORE}</strong>
                  <span> / 100</span>
                </div>
              </div>
            </div>
            <div className="hero-report-level">
              <p>Estimasi CEFR</p>
              <div><strong>B2</strong><span lang="en">Intermediate</span></div>
            </div>
          </div>

          <h3 id="hero-skills-title">Skor per skill</h3>
          <ul className="hero-report-skills" aria-labelledby="hero-skills-title">
            {SKILLS.map(({ name, score }) => (
              <li key={name}>
                <span className="hero-skill-name" lang="en">{name}</span>
                <strong className="hero-skill-value">{score}</strong>
                <div className="hero-skill-track" aria-hidden="true">
                  <span style={{ "--skill-score": `${score}%` } as CSSProperties} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}
