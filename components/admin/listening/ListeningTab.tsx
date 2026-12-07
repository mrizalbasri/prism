"use client";

import { useEffect, useState } from "react";
import {
  LISTENING_CATEGORIES,
  LISTENING_CATEGORY_LABELS,
  PRACTICE_LEVELS,
  PRACTICE_LEVEL_LABELS,
} from "@/lib/comprehension-practice";
import type { AdminListeningTrack } from "@/components/admin/comprehension/types";
import { ListeningFormModal } from "./ListeningFormModal";

export default function ListeningTab() {
  const [tracks, setTracks] = useState<AdminListeningTrack[]>([]);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshNonce, setRefreshNonce] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminListeningTrack | null>(null);

  useEffect(() => {
    let active = true;
    async function run() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "15",
        });
        if (search.trim()) params.set("search", search.trim());
        if (levelFilter) params.set("level", levelFilter);
        if (categoryFilter) params.set("category", categoryFilter);

        const res = await fetch(`/api/admin/listening?${params.toString()}`);
        if (!active) return;
        if (!res.ok) throw new Error("Gagal memuat daftar audio");
        const data = await res.json();
        if (!active) return;
        setError(null);
        setTracks(data.tracks ?? []);
        setTotalPages(data.pagination?.totalPages ?? 1);
        setTotal(data.pagination?.total ?? 0);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Terjadi kesalahan");
      } finally {
        if (active) setIsLoading(false);
      }
    }
    void run();
    return () => {
      active = false;
    };
  }, [page, search, levelFilter, categoryFilter, refreshNonce]);

  const handleDelete = async (track: AdminListeningTrack) => {
    if (!window.confirm(`Hapus paket audio "${track.title}"? Riwayat sesi mahasiswa tetap tersimpan.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/listening/${track.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus track audio");
      setRefreshNonce((n) => n + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus");
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-hanken text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-teal-600">headphones</span>
            Kelola Listening Practice
          </h1>
          <p className="font-inter text-xs text-gray-500 dark:text-gray-400 mt-1">
            Total {total} paket audio aktif untuk latihan mandiri mahasiswa.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-hanken font-bold text-xs flex items-center gap-2 self-start md:self-center cursor-pointer shadow-sm"
        >
          <span className="material-symbols-outlined text-base">add</span>
          Tambah Audio Baru
        </button>
      </div>

      <div className="bg-white dark:bg-gray-850 rounded-2xl border border-gray-150 dark:border-gray-700 p-4 flex flex-wrap gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Cari judul atau deskripsi audio..."
          className="flex-1 min-w-[200px] rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3.5 py-2 text-xs text-gray-900 dark:text-white"
        />
        <select
          value={levelFilter}
          onChange={(e) => {
            setLevelFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200"
        >
          <option value="">Semua Level</option>
          {PRACTICE_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {PRACTICE_LEVEL_LABELS[lvl]}
            </option>
          ))}
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200"
        >
          <option value="">Semua Kategori</option>
          {LISTENING_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {LISTENING_CATEGORY_LABELS[cat]}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 px-4 py-3 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-850 rounded-3xl border border-gray-150 dark:border-gray-700 overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="p-8 text-center text-xs text-gray-400">Memuat data audio...</div>
        ) : tracks.length === 0 ? (
          <div className="p-10 text-center text-xs text-gray-400">
            Belum ada paket audio ditemukan.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  <th className="py-3.5 px-5">Judul & Deskripsi</th>
                  <th className="py-3.5 px-4">Level</th>
                  <th className="py-3.5 px-4">Sumber Audio</th>
                  <th className="py-3.5 px-4 text-center">Soal</th>
                  <th className="py-3.5 px-4 text-center">Sesi</th>
                  <th className="py-3.5 px-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
                {tracks.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-gray-50/70 dark:hover:bg-gray-800/40 transition-colors"
                  >
                    <td className="py-4 px-5 max-w-md">
                      <p className="font-hanken font-bold text-gray-900 dark:text-white">
                        {t.title}
                      </p>
                      <p className="font-inter text-[11px] text-gray-500 dark:text-gray-400 line-clamp-1 mt-0.5">
                        {t.description}
                      </p>
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300">
                        {PRACTICE_LEVEL_LABELS[t.level]}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          t.audioUrl
                            ? "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        {t.audioUrl ? "File Audio" : "TTS Hybrid"}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center font-mono font-bold text-gray-900 dark:text-white">
                      {t._count.questions}
                    </td>
                    <td className="py-4 px-4 text-center font-mono text-gray-500 dark:text-gray-400">
                      {t._count.sessions}
                    </td>
                    <td className="py-4 px-5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(t);
                            setModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 font-bold text-[11px] hover:bg-blue-100 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(t)}
                          className="px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 font-bold text-[11px] hover:bg-red-100 cursor-pointer"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
            <span className="text-gray-500">
              Halaman {page} dari {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 cursor-pointer"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <ListeningFormModal
          initialData={editingItem}
          onClose={() => setModalOpen(false)}
          onSaved={() => {
            setModalOpen(false);
            setRefreshNonce((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}
