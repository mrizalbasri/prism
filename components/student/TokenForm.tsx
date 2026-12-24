import React from 'react';

interface TokenFormProps {
  tokenInput: string;
  setTokenInput: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  isVerifying: boolean;
  tokenError: string | null;
}

export function TokenForm({ tokenInput, setTokenInput, onSubmit, isVerifying, tokenError }: TokenFormProps) {
  return (
    <div className="bg-white dark:bg-gray-850 rounded-3xl border border-primary/10 dark:border-gray-700 p-6 md:p-8 space-y-4 max-w-xl animate-fadeIn">
      <h3 className="font-hanken font-bold text-primary dark:text-white text-xl flex items-center gap-2">
        <span className="material-symbols-outlined text-teal-700">lock</span>
        Aktifkan Modul Belajar Mandiri
      </h3>
      <p className="font-inter text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
        Anda telah menyelesaikan Placement Test. Untuk mulai mengakses modul latihan mandiri, masukkan <strong>token akses</strong> dari dosen Anda.
      </p>
      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3 pt-2">
        <input
          type="text"
          aria-label="Token akses"
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="Token dari dosen"
          className="flex-1 bg-gray-50 dark:bg-gray-900 border border-primary/20 dark:border-gray-700 rounded-full px-5 py-3 text-sm font-semibold focus:outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 placeholder:normal-case placeholder:font-normal placeholder-gray-500 transition-colors uppercase text-gray-900 dark:text-white"
        />
        <button
          type="submit"
          disabled={isVerifying}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold px-6 py-3 rounded-full transition-all cursor-pointer border-0 shrink-0"
        >
          {isVerifying ? "Memverifikasi..." : "Aktifkan Modul"}
        </button>
      </form>
      {tokenError && (
        <p className="text-sm font-semibold text-red-700 dark:text-red-400 flex items-center gap-1.5 pt-1 animate-fadeIn">
          <span className="material-symbols-outlined text-sm">error</span>
          {tokenError}
        </p>
      )}
    </div>
  );
}
