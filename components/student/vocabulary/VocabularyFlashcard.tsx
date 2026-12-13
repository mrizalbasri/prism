import { PracticeIcon } from "../PracticeIcon";
import type { VocabularyCard } from "./types";

type VocabularyFlashcardProps = {
  card: VocabularyCard;
  isFlipped: boolean;
  onFlip: () => void;
  onReview: (quality: 1 | 2 | 3 | 4 | 5) => void;
  isSubmitting?: boolean;
};

const reviewOptions = [
  { quality: 1 as const, label: "Lupa", color: "text-red-700 dark:text-red-400" },
  { quality: 2 as const, label: "Sulit", color: "text-orange-700 dark:text-orange-400" },
  { quality: 3 as const, label: "Cukup", color: "text-yellow-700 dark:text-yellow-400" },
  { quality: 4 as const, label: "Baik", color: "text-green-700 dark:text-green-400" },
  { quality: 5 as const, label: "Mudah", color: "text-blue-700 dark:text-blue-400" },
];

export default function VocabularyFlashcard({ card, isFlipped, onFlip, onReview, isSubmitting = false }: VocabularyFlashcardProps) {
  const levelColor = card.level === "Advanced" ? "bg-green-500/20 text-green-600 dark:text-green-400" : card.level === "Intermediate" ? "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400" : "bg-red-500/20 text-red-600 dark:text-red-400";
  return (
    <div className="space-y-8">
      <button type="button" aria-label={isFlipped ? `Sembunyikan definisi ${card.word}` : `Lihat definisi ${card.word}`} className="relative w-full h-[360px] cursor-pointer perspective-1000" onClick={onFlip} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onFlip(); } }}>
        <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? "rotate-y-180" : ""}`}>
          <div className="absolute inset-0 backface-hidden bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-8 md:p-12 flex flex-col items-center justify-center text-center shadow-xl border border-blue-500/30">
            <PracticeIcon name="vocabulary" size={60} className="mb-6" />
            <h2 className="font-hanken text-4xl md:text-5xl font-black text-white tracking-tight mb-4 select-none">{card.word}</h2>
            <span className="bg-white/20 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border border-white/20">{card.level}</span>
            <p className="absolute bottom-6 text-white/50 text-xs font-inter uppercase tracking-widest select-none">Klik kartu untuk membalik</p>
          </div>
          <div className="absolute inset-0 backface-hidden rotate-y-180 bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 p-8 md:p-12 flex flex-col justify-between shadow-xl">
            <div className="space-y-6"><div className="flex justify-between items-start border-b border-gray-100 dark:border-gray-800 pb-4"><h2 className="font-hanken text-3xl font-bold text-gray-900 dark:text-white">{card.word}</h2><span className={`px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${levelColor}`}>{card.level}</span></div><div className="space-y-2"><span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Definisi</span><p className="font-inter text-base text-gray-700 dark:text-gray-200 leading-relaxed">{card.definition}</p></div><div className="space-y-2"><span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Contoh Kalimat</span><p className="font-inter text-sm text-gray-600 dark:text-gray-300 italic leading-relaxed bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">&quot;{card.example}&quot;</p></div></div>
            <p className="text-gray-400 text-center text-xs font-inter uppercase tracking-widest select-none pt-4">Klik untuk membalik kembali</p>
          </div>
        </div>
      </button>
      {isFlipped && (
        <div className="space-y-4 animate-fadeIn">
          <p className="text-center font-hanken text-sm font-bold text-gray-700 dark:text-gray-300">Seberapa baik Anda mengingat kata ini?</p>
          <div className="grid grid-cols-5 gap-1.5 sm:gap-4">
            {reviewOptions.map((option) => (
              <button
                type="button"
                key={option.quality}
                onClick={() => onReview(option.quality)}
                disabled={isSubmitting}
                className="flex flex-col items-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 py-3 text-gray-800 dark:text-gray-100 hover:border-teal-500 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer motion-safe:transition-transform motion-safe:enabled:hover:-translate-y-0.5"
              >
                <span aria-hidden="true" className={"flex items-end gap-0.5 " + option.color}>
                  {reviewOptions.map(({ quality }) => (
                    <span
                      key={quality}
                      className={quality <= option.quality ? "w-1 rounded-sm bg-current" : "w-1 rounded-sm bg-gray-200 dark:bg-gray-600"}
                      style={{ height: 4 + quality * 3 }}
                    />
                  ))}
                </span>
                <span className="font-hanken text-[11px] sm:text-xs font-bold">{option.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
