"use client";

import { useState } from "react";
import { Check, Sparkles, Volume2 } from "lucide-react";
import { PracticeIcon, type PracticeArt } from "@/components/student/PracticeIcon";
import "./hero-preview.css";
import "./hero-preview-workspace.css";

type HeroSkillId = "vocabulary" | "grammar" | "listening" | "reading" | "writing" | "speaking";

type HeroSkill = {
  id: PracticeArt & HeroSkillId;
  name: string;
  shortName: string;
  category: string;
  score: number;
  level: string;
  modeLabel: string;
  promptLabel: string;
  lead: string;
  correction?: string;
  note: string;
  nextStep: string;
};

const SKILLS: readonly HeroSkill[] = [
  {
    id: "vocabulary",
    name: "Vocabulary",
    shortName: "Vocab",
    category: "Flashcard & Spaced Repetition",
    score: 84,
    level: "Upper-Intermediate",
    modeLabel: "Kosakata Akademik",
    promptLabel: "KARTU KATA AKTIF",
    lead: "coherent",
    note: "Padu. Kalimatnya nyambung dan runtut, bukan cuma tata bahasanya yang benar.",
    nextStep: "Ulas 12 kata akademik dengan jadwal spaced repetition.",
  },
  {
    id: "grammar",
    name: "Grammar",
    shortName: "Grammar",
    category: "Deteksi & Transformasi Kalimat",
    score: 76,
    level: "Intermediate",
    modeLabel: "Subject-Verb Agreement",
    promptLabel: "PERBAIKAN STRUKTUR",
    lead: "The results suggest a clear shift.",
    correction: 'Hindari "suggests" — subjek jamak "results" memakai kata kerja tanpa -s.',
    note: "Latihan fokus pada tense, klausa akademik, dan kesesuaian subjek-predikat.",
    nextStep: "Kerjakan 10 soal koreksi kalimat akademik.",
  },
  {
    id: "listening",
    name: "Listening",
    shortName: "Listening",
    category: "Audio Kuliah & Percakapan",
    score: 82,
    level: "Upper-Intermediate",
    modeLabel: "Pemutar Adaptif 0.85×–1.25×",
    promptLabel: "CUPLIKAN AUDIO KULIAH",
    lead: "Turn to page twelve before we review the methodology.",
    note: "Transkrip baru terbuka setelah kamu menjawab, supaya telinga terbiasa menangkap inti.",
    nextStep: "Dengarkan 2 dialog kampus dengan kontrol kecepatan audio.",
  },
  {
    id: "reading",
    name: "Reading",
    shortName: "Reading",
    category: "Teks Akademik & Highlight",
    score: 80,
    level: "Intermediate+",
    modeLabel: "Pemahaman Ide Pokok",
    promptLabel: "KUTIPAN BACAAN",
    lead: "The study found no direct link between screen time and GPA.",
    note: "Jawaban harus menempel pada bukti kalimat di teks, bukan asumsi pribadi.",
    nextStep: "Latih highlight bukti teks dan kosakata kunci bacaan.",
  },
  {
    id: "writing",
    name: "Writing",
    shortName: "Writing",
    category: "Esai & Koreksi AI",
    score: 74,
    level: "Intermediate",
    modeLabel: "Penilaian AI · Bahasa Indonesia",
    promptLabel: "UMPAN BALIK PARAGRAF",
    lead: "This essay will discuss…",
    correction: "Ganti pembuka umum dengan klaim argumen yang langsung spesifik.",
    note: "AI menilai tata bahasa, struktur argumen, dan ketepatan kosakata secara rinci.",
    nextStep: "Revisi paragraf pembuka lalu cek ulang skor esaimu.",
  },
  {
    id: "speaking",
    name: "Speaking",
    shortName: "Speaking",
    category: "Skenario & Evaluasi Suara AI",
    score: 78,
    level: "Intermediate",
    modeLabel: "Rekaman & Analisis Kelancaran",
    promptLabel: "RESPONS LISAN",
    lead: "I'd rather start with the main finding first.",
    note: "Rekam jawabanmu pada skenario diskusi atau presentasi untuk umpan balik AI.",
    nextStep: "Coba simulasi presentasi 60 detik dan tinjau kelancaranmu.",
  },
];

const JOURNEY_CHECKLIST = [
  "Selesaikan tes 6 skill (±55 menit)",
  "Terima laporan skor & level",
  "Buka 6 modul latihan dengan token",
] as const;

export default function HeroAppPreview() {
  const [skillId, setSkillId] = useState<HeroSkillId>("vocabulary");
  const skill = SKILLS.find((item) => item.id === skillId) ?? SKILLS[0];

  return (
    <div className="hero-showcase-frame">
      <div className="hero-app-window">
        <div className="hero-window-chrome">
          <div className="hero-window-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div className="hero-window-url">prism.president.ac.id / student</div>
          <span className="hero-window-pill">
            <Sparkles size={11} aria-hidden="true" />
            Simulasi Workspace
          </span>
        </div>

        <div className="hero-window-body">
          <div className="hero-app-sidebar">
            <div className="hero-sidebar-head">
              <span className="hero-sidebar-eyebrow">ENAM SKILL</span>
              <strong>Peta Kemampuan</strong>
            </div>

            <div className="hero-sidebar-nav" role="group" aria-label="Daftar skill PRISM">
              {SKILLS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === skill.id}
                  onClick={() => setSkillId(item.id)}
                >
                  <span className="hero-nav-name">{item.name}</span>
                  <span className="hero-nav-score">{item.score}</span>
                </button>
              ))}
            </div>

            <div className="hero-sidebar-summary">
              <span>Skor Simulasi</span>
              <div className="hero-summary-row">
                <strong>79</strong>
                <small>/ 100 · B1+</small>
              </div>
            </div>
          </div>

          <div className="hero-app-main">
            <div className="hero-main-header">
              <div className="hero-main-title">
                <span className="hero-main-icon" aria-hidden="true">
                  <PracticeIcon name={skill.id} size={36} />
                </span>
                <div>
                  <span className="hero-main-category">{skill.category}</span>
                  <p className="hero-main-heading">{skill.name}</p>
                </div>
              </div>
              <div className="hero-main-score">
                <span>{skill.score}</span>
                <small>/100</small>
              </div>
            </div>

            <div className="hero-main-progress" aria-hidden="true">
              <span style={{ width: `${skill.score}%` }} />
            </div>

            <div aria-live="polite">
              <div className="hero-main-card" key={skill.id}>
                <div className="hero-main-card-meta">
                  <span>{skill.promptLabel}</span>
                  <span className="hero-mode-chip">
                    {(skill.id === "listening" || skill.id === "speaking") && (
                      <Volume2 size={12} aria-hidden="true" />
                    )}
                    {skill.modeLabel}
                  </span>
                </div>

                <p className="hero-live-lead" lang="en">
                  {skill.lead}
                </p>

                {skill.correction && <p className="hero-live-correction">{skill.correction}</p>}
                <p className="hero-live-note">{skill.note}</p>
              </div>
            </div>

            <div className="hero-mini-bars" role="group" aria-label="Ringkasan skor enam skill">
              {SKILLS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`hero-mini-bar${item.id === skill.id ? " is-active" : ""}`}
                  aria-pressed={item.id === skill.id}
                  onClick={() => setSkillId(item.id)}
                >
                  <span className="mini-bar-label">{item.shortName}</span>
                  <span className="mini-bar-track" aria-hidden="true">
                    <span style={{ width: `${item.score}%` }} />
                  </span>
                  <span className="mini-bar-value">{item.score}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="hero-app-rail">
            <div className="hero-rail-card">
              <span className="hero-rail-kicker">REKOMENDASI PRISM</span>
              <strong>Level {skill.level}</strong>
              <p>{skill.nextStep}</p>
            </div>

            <div className="hero-rail-card is-steps">
              <span className="hero-rail-kicker">ALUR MAHASISWA</span>
              <ul>
                {JOURNEY_CHECKLIST.map((step) => (
                  <li key={step}>
                    <span className="hero-step-check" aria-hidden="true">
                      <Check size={12} />
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
