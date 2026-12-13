"use client";

import { PRACTICE_LEVEL_LABELS, PRACTICE_LEVELS, type PracticeLevel } from "@/lib/comprehension-practice";
import { PracticeIcon } from "../PracticeIcon";
import { PracticeMaterialCard, type PracticeMaterial } from "./PracticeMaterialCard";

interface Props<Category extends string> {
  kind: "reading" | "listening";
  items: PracticeMaterial[];
  categories: readonly Category[];
  labels: Record<Category, string>;
  levelFilter: PracticeLevel | "";
  onlyNew: boolean;
  onOnlyNewChange: (checked: boolean) => void;
  categoryFilter: Category | "";
  onLevelChange: (level: PracticeLevel | "") => void;
  onCategoryChange: (category: Category | "") => void;
  onSelect: (id: string) => void;
  isLoading: boolean;
}

export function PracticeMaterialList<Category extends string>({
  kind, items, categories, labels, levelFilter, categoryFilter,
  onLevelChange, onCategoryChange, onSelect, isLoading, onlyNew, onOnlyNewChange,
}: Props<Category>) {
  const visible = onlyNew ? items.filter(item => item.sessionCount === 0) : items;
  const filtered = Boolean(levelFilter || categoryFilter || onlyNew);
  const material = kind === "reading" ? "bacaan" : "audio";
  const grid = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5";

  function resetFilters() {
    onOnlyNewChange(false);
    onLevelChange("");
    onCategoryChange("");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-gray-200 bg-white p-4 text-sm dark:border-gray-700 dark:bg-gray-850">
        <div role="group" aria-label="Level" className="flex flex-wrap gap-1">
          {(["", ...PRACTICE_LEVELS] as const).map(level => (
            <button
              key={level || "all"}
              type="button"
              aria-pressed={levelFilter === level}
              onClick={() => onLevelChange(level)}
              className="cursor-pointer rounded-lg px-1.5 sm:px-2.5 py-2 text-xs font-bold text-gray-600 hover:bg-gray-100 aria-pressed:bg-teal-700 aria-pressed:text-white dark:text-gray-200 dark:hover:bg-gray-700 dark:aria-pressed:bg-teal-700"
            >
              {level ? PRACTICE_LEVEL_LABELS[level] : "Semua"}
            </button>
          ))}
        </div>
        <label className="flex min-w-0 items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-200">
          Kategori
          <select
            id={`${kind}-category-filter`}
            value={categoryFilter}
            onChange={event => onCategoryChange(event.target.value as Category | "")}
            className="min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-2 py-2 dark:border-gray-700 dark:bg-gray-900"
          >
            <option value="">Semua Kategori</option>
            {categories.map(category => <option key={category} value={category}>{labels[category]}</option>)}
          </select>
        </label>
        <label className="flex cursor-pointer items-center gap-2 py-1 text-xs font-semibold text-gray-700 dark:text-gray-200">
          <input type="checkbox" checked={onlyNew} onChange={event => onOnlyNewChange(event.target.checked)} className="size-4 accent-teal-700" />
          Belum dikerjakan
        </label>
        {filtered && (
          <button type="button" onClick={resetFilters} className="cursor-pointer py-1 text-xs font-bold text-teal-700 hover:underline dark:text-teal-300">
            Hapus filter
          </button>
        )}
      </div>

      {isLoading ? (
        <div className={grid} role="status">
          <span className="sr-only">Memuat {material}…</span>
          {[1, 2, 3].map(i => <div key={i} className="h-60 rounded-2xl bg-white motion-safe:animate-pulse dark:bg-gray-850" />)}
        </div>
      ) : visible.length === 0 ? (
        <div role="status" className="space-y-2 rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-850">
          <PracticeIcon name="kingfisher-review" size={56} className="mx-auto" />
          <h3 className="font-hanken font-bold text-gray-900 dark:text-white">
            {onlyNew && items.length ? "Semua materi di pilihan ini sudah dikerjakan" :
              filtered ? `Tidak ada ${material} yang cocok` : `Belum ada ${material} tersedia`}
          </h3>
          {filtered && <p className="text-sm text-gray-600 dark:text-gray-300">Hapus filter untuk melihat semua {material}.</p>}
        </div>
      ) : (
        <div className={grid}>
          {visible.map(item => <PracticeMaterialCard key={item.id} item={item} onSelect={onSelect} />)}
        </div>
      )}
    </div>
  );
}
