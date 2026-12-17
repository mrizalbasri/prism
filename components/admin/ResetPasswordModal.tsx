"use client";

import { useState } from "react";

type ResetPasswordModalProps = {
  student: { id: string; fullName: string; email: string } | null;
  onClose: () => void;
};

const TEMP_PASSWORD_CHARSET =
  "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";

function generateTemporaryPassword(length = 12): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(
    bytes,
    (byte) => TEMP_PASSWORD_CHARSET[byte % TEMP_PASSWORD_CHARSET.length]
  ).join("");
}

export default function ResetPasswordModal({
  student,
  onClose,
}: ResetPasswordModalProps) {
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedPassword, setSavedPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!student) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!student) return;
    if (newPassword.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: student.id, newPassword }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal mereset password mahasiswa.");
        return;
      }

      setSavedPassword(newPassword);
    } catch {
      setError("Terjadi kesalahan jaringan saat mereset password.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCopy() {
    if (!savedPassword) return;
    try {
      await navigator.clipboard.writeText(savedPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Gagal menyalin ke clipboard. Salin secara manual.");
    }
  }

  function handleClose() {
    setNewPassword("");
    setError(null);
    setSavedPassword(null);
    setCopied(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-900">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-hanken text-lg font-extrabold text-gray-900 dark:text-white">
              Reset Password Mahasiswa
            </h3>
            <p className="mt-0.5 font-inter text-xs text-gray-500 dark:text-gray-400">
              {student.fullName} ({student.email})
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
            aria-label="Tutup modal"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300">
            {error}
          </div>
        )}

        {savedPassword ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/40 dark:bg-emerald-900/20">
              <p className="font-hanken text-xs font-bold text-emerald-700 dark:text-emerald-300">
                Password berhasil diperbarui!
              </p>
              <p className="mt-1 font-inter text-xs text-emerald-600 dark:text-emerald-400">
                Bagikan sandi sementara berikut kepada mahasiswa:
              </p>
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2 dark:border-emerald-800 dark:bg-gray-950">
                <code className="font-mono text-sm font-bold text-gray-900 dark:text-white">
                  {savedPassword}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700"
                >
                  {copied ? "Tersalin" : "Salin"}
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="w-full rounded-xl bg-gray-900 py-2.5 font-hanken text-xs font-bold text-white hover:bg-gray-800 dark:bg-white dark:text-gray-900"
            >
              Selesai
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="font-inter text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Password Sementara (min. 8 karakter)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setNewPassword(generateTemporaryPassword());
                    setShowPassword(true);
                    setError(null);
                  }}
                  className="text-[11px] font-bold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Buat Acak
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Masukkan password baru..."
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 pr-10 font-mono text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label={showPassword ? "Sembunyikan" : "Tampilkan"}
                >
                  <span className="material-symbols-outlined text-base">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl border border-gray-200 px-4 py-2 font-hanken text-xs font-bold text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving || newPassword.length < 8}
                className="rounded-xl bg-blue-600 px-4 py-2 font-hanken text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {isSaving ? "Menyimpan..." : "Simpan Password"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
