import { PracticeIcon } from "../PracticeIcon";

const categories = [
  { id: "ALL", label: "Semua Kategori", icon: "vocabulary", desc: "Pelajari semua kategori kata" },
  { id: "ACADEMIC", label: "Academic", icon: "academic", desc: "Kata umum perkuliahan & jurnal" },
  { id: "BUSINESS", label: "Business", icon: "business", desc: "Kata presentasi & negosiasi" },
  { id: "TECHNICAL", label: "Technical", icon: "technical", desc: "Kosakata teknis & sains" },
] as const;

type VocabularySessionStartProps = {
  category: string;
  onCategoryChange: (category: string) => void;
  onStart: () => void;
};

export default function VocabularySessionStart({
  category,
  onCategoryChange,
  onStart,
}: VocabularySessionStartProps) {
  return (
    <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-5 sm:px-6 sm:py-12 flex flex-col justify-center">
      <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-200 dark:border-gray-700 p-5 sm:p-8 md:p-12 text-center shadow-xl space-y-5 sm:space-y-8 animate-fadeIn">
        <div className="space-y-3">
          <PracticeIcon name="kingfisher-study" size={68} className="mx-auto" />
          <h1 className="font-hanken text-2xl sm:text-3xl font-extrabold text-gray-950 dark:text-white">Latihan Kosakata</h1>
          <p className="font-inter text-sm text-gray-600 dark:text-gray-400">Pilih kategori kosakata yang ingin Anda pelajari hari ini.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4 text-left">
          {categories.map((item) => (
            <button
              key={item.id}
              onClick={() => onCategoryChange(item.id)}
              aria-pressed={category === item.id}
              type="button"
              className={`p-3 sm:p-5 rounded-2xl border text-left transition-colors flex items-center sm:flex-col sm:items-start gap-3 group cursor-pointer ${category === item.id ? "border-teal-600 bg-teal-50 dark:border-teal-400 dark:bg-teal-500/10" : "border-gray-200 dark:border-gray-700 hover:border-teal-400 bg-white dark:bg-gray-800"}`}
            >
              <PracticeIcon name={item.icon} size={36} className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5" />
              <span>
                <span className="block font-hanken font-bold text-sm text-gray-900 dark:text-white">{item.label}</span>
                <span className="block font-inter text-xs text-gray-600 dark:text-gray-400">{item.desc}</span>
              </span>
            </button>
          ))}
        </div>
        <button onClick={onStart} type="button" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-hanken text-base font-bold py-4 rounded-xl hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2 animate-fadeIn">
          <span className="material-symbols-outlined">play_arrow</span>Mulai Sesi Belajar
        </button>
      </div>
    </main>
  );
}
