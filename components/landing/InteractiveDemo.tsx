"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, RotateCcw, Sparkles } from "lucide-react";
import { LANDING_ONLY } from "@/lib/landing-only";

type CorrectionType = "grammar" | "tense" | "article" | "preposition" | "other";

type Correction = {
  original: string;
  corrected: string;
  explanation: string;
  type: CorrectionType;
};

type Sample = {
  id: string;
  label: string;
  text: string;
  correctedText: string;
  score: number;
  corrections: Correction[];
};

const TYPE_LABELS: Record<CorrectionType, string> = {
  grammar: "Grammar",
  tense: "Tense",
  article: "Article",
  preposition: "Preposition",
  other: "Catatan",
};

const SAMPLES: readonly Sample[] = [
  {
    id: "sample-1",
    label: "Contoh 01",
    text: "I has went to library yesterday for read book.",
    correctedText: "I went to the library yesterday to read a book.",
    score: 65,
    corrections: [
      {
        original: "has went",
        corrected: "went",
        explanation:
          "Gunakan simple past tense ('went') karena ada penanda waktu spesifik di masa lalu ('yesterday'). Selain itu, 'has went' secara tata bahasa tidak tepat (seharusnya 'has gone' jika present perfect).",
        type: "tense",
      },
      {
        original: "to library",
        corrected: "to the library",
        explanation:
          "Tambahkan kata sandang 'the' sebelum kata benda spesifik 'library' yang dapat dihitung (countable singular noun).",
        type: "article",
      },
      {
        original: "for read book",
        corrected: "to read a book",
        explanation:
          "Gunakan to-infinitive ('to read') untuk menyatakan tujuan aktivitas, dan tambahkan artikel 'a' sebelum kata benda tunggal 'book'.",
        type: "preposition",
      },
    ],
  },
  {
    id: "sample-2",
    label: "Contoh 02",
    text: "He do not like apple because it are sour.",
    correctedText: "He does not like apples because they are sour.",
    score: 70,
    corrections: [
      {
        original: "do not",
        corrected: "does not",
        explanation:
          "Gunakan kata kerja bantu 'does' untuk subjek orang ketiga tunggal (He/She/It).",
        type: "grammar",
      },
      {
        original: "like apple",
        corrected: "like apples",
        explanation:
          "Gunakan bentuk jamak 'apples' atau tambahkan artikel seperti 'an apple' jika merujuk buah secara umum.",
        type: "article",
      },
      {
        original: "it are",
        corrected: "they are",
        explanation:
          "Karena merujuk pada buah-buah apel (jamak) dari frasa sebelumnya, subjek harus diganti 'they' untuk berpasangan dengan to-be jamak 'are'. Jika merujuk tunggal, seharusnya 'it is'.",
        type: "grammar",
      },
    ],
  },
  {
    id: "sample-3",
    label: "Contoh 03",
    text: "She is more taller than her sister.",
    correctedText: "She is taller than her sister.",
    score: 85,
    corrections: [
      {
        original: "more taller",
        corrected: "taller",
        explanation:
          "Kata sifat bersuku kata satu seperti 'tall' mendapat akhiran '-er' (taller) untuk menyatakan komparatif. Menambahkan kata 'more' di depannya adalah pemubaziran kata (double comparative).",
        type: "grammar",
      },
    ],
  },
];

function renderDraftSentence(text: string, corrections: Correction[], highlight: boolean) {
  if (!highlight) return text;

  const ranges: Array<{ start: number; end: number }> = [];
  let cursor = 0;

  for (const correction of corrections) {
    const idx = text.indexOf(correction.original, cursor);
    if (idx !== -1) {
      ranges.push({ start: idx, end: idx + correction.original.length });
      cursor = idx + correction.original.length;
    }
  }

  if (ranges.length === 0) return text;

  const segments: Array<{ value: string; marked: boolean }> = [];
  let pos = 0;
  for (const range of ranges) {
    if (range.start > pos) {
      segments.push({ value: text.slice(pos, range.start), marked: false });
    }
    segments.push({ value: text.slice(range.start, range.end), marked: true });
    pos = range.end;
  }
  if (pos < text.length) {
    segments.push({ value: text.slice(pos), marked: false });
  }

  return segments.map((segment, index) =>
    segment.marked ? (
      <mark className="demo-error-mark" key={`${segment.value}-${index}`}>
        {segment.value}
      </mark>
    ) : (
      <Fragment key={`${segment.value}-${index}`}>{segment.value}</Fragment>
    ),
  );
}

export default function InteractiveDemo() {
  const [selectedId, setSelectedId] = useState<string>(SAMPLES[0].id);
  const [revealed, setRevealed] = useState(false);

  const sample = SAMPLES.find((item) => item.id === selectedId) ?? SAMPLES[0];

  const handleSelectSample = (id: string) => {
    setSelectedId(id);
    setRevealed(false);
  };

  return (
    <div className="writing-demo-stage">
      <div className="writing-demo">
        <div className="demo-heading">
          <div className="demo-title-group">
            <strong>Writing Practice</strong>
            <span className="demo-pill">
              <Sparkles size={12} aria-hidden="true" />
              Simulasi AI
            </span>
          </div>
          <div className="demo-sample-rail" role="group" aria-label="Pilih contoh kalimat">
            {SAMPLES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === sample.id}
                onClick={() => handleSelectSample(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="demo-draft-card" key={sample.id}>
          <div className="demo-draft-meta">
            <span>KALIMAT DRAF</span>
            <span className={`demo-draft-status${revealed ? " is-checked" : ""}`}>
              {revealed ? `${sample.corrections.length} catatan ditemukan` : "Siap diperiksa"}
            </span>
          </div>
          <p className="demo-draft-text" lang="en">
            {renderDraftSentence(sample.text, sample.corrections, revealed)}
          </p>
        </div>

        <button
          type="button"
          className="landing-button primary demo-reveal"
          aria-expanded={revealed}
          aria-controls="writing-demo-result"
          onClick={() => setRevealed((prev) => !prev)}
        >
          {revealed ? "Tutup Koreksi" : "Lihat Koreksi AI"}
          {revealed ? (
            <RotateCcw size={16} aria-hidden="true" />
          ) : (
            <ArrowRight size={16} aria-hidden="true" />
          )}
        </button>

        <div id="writing-demo-result" aria-live="polite" aria-atomic="true">
          {revealed && (
            <div className="demo-result" key={`${sample.id}-result`}>
              <div className="demo-corrected-box">
                <div className="demo-corrected-head">
                  <h3>
                    <Check size={16} aria-hidden="true" />
                    Kalimat yang diperbaiki
                  </h3>
                  <span className="demo-score-badge">Skor draf {sample.score}/100</span>
                </div>
                <p className="demo-corrected" lang="en">
                  {sample.correctedText}
                </p>
              </div>

              <ul className="demo-correction-list">
                {sample.corrections.map((correction) => (
                  <li key={correction.original}>
                    <div className="demo-diff-row">
                      <div className="demo-diff-pair" lang="en">
                        <del className="demo-diff-old">{correction.original}</del>
                        <span className="sr-only" lang="id">
                          {" "}
                          diubah menjadi{" "}
                        </span>
                        <ArrowRight size={13} aria-hidden="true" />
                        <ins className="demo-diff-new">{correction.corrected}</ins>
                      </div>
                      <span className="demo-type-chip">{TYPE_LABELS[correction.type]}</span>
                    </div>
                    <p>{correction.explanation}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {!LANDING_ONLY && (
          <p className="demo-signup">
            Ingin umpan balik untuk tulisanmu sendiri?{" "}
            <Link href="/register">
              Mulai belajar di PRISM
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
